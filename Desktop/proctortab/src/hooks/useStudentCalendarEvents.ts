import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebase';
import { useSession } from '@/hooks/useSession';
import { useAuth } from '@/hooks/useAuth';
import { resolveEnrollmentStudentId } from '@/utils/studentEnrollmentId';
import { useAttendanceCalendar } from '@/hooks/useAttendanceCalendar';
import type { CourseAssessment, CourseAssignment, Session } from '@/context/SessionContext';
import type { AttendanceStatus } from '@/types/attendance';

export type StudentCalendarEventType = 'quiz' | 'exam' | 'activity' | 'attendance';

export interface StudentCalendarEvent {
  id: string;
  type: StudentCalendarEventType;
  title: string;
  courseId?: string;
  courseTitle: string;
  startsAt: Date;
  dateKey: string;
  rawDate: string;
  description?: string;
  attendanceStatus?: AttendanceStatus;
  scannedByProfessor?: string;
  timeLabel?: string;
}

function parseLocalDateString(value: string): Date | null {
  const raw = String(value || '').trim();
  if (!raw) return null;

  const dateOnlyMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Date(Number(year), Number(month) - 1, Number(day), 0, 0, 0, 0);
  }

  const dateTimeMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (dateTimeMatch) {
    const [, year, month, day, hours, minutes] = dateTimeMatch;
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      0,
      0
    );
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function mapEventTypeFromAssessment(assessment: Pick<CourseAssessment, 'assessmentType'>): StudentCalendarEventType {
  return String(assessment.assessmentType || 'exam').toLowerCase() === 'quiz' ? 'quiz' : 'exam';
}

function mapRealtimeAssessmentDoc(docData: any): CourseAssessment | null {
  if (docData?.kind && docData.kind !== 'course-assessment') return null;
  return {
    id: String(docData.id ?? ''),
    title: String(docData.title ?? 'Untitled assessment'),
    duration: Number(docData.duration ?? 30),
    dueDate: String(docData.dueDate ?? ''),
    questions: Number(docData.questions ?? 0),
    assessmentType: String(docData.assessmentType ?? 'exam').toLowerCase() === 'quiz' ? 'quiz' : 'exam',
    maxScore: Number(docData.maxScore ?? 100),
    passingScore: Number(docData.passingScore ?? 60),
    maxAttempts: Number(docData.maxAttempts ?? 1),
    randomizeQuestions: Boolean(docData.randomizeQuestions),
    randomizeChoices: Boolean(docData.randomizeChoices),
    allowQuestionNavigation: docData.allowQuestionNavigation !== false,
    password: String(docData.password ?? '').trim() || undefined,
    useGlobalDetectors: docData.useGlobalDetectors ?? true,
    detectors: docData.detectors ?? undefined,
    submissions: Array.isArray(docData.submissions) ? docData.submissions : [],
  };
}

function mergeAssessments(localAssessments: CourseAssessment[], realtimeAssessments: CourseAssessment[]) {
  const map = new Map<string, CourseAssessment>();
  localAssessments.forEach((assessment) => map.set(String(assessment.id), assessment));
  realtimeAssessments.forEach((assessment) => map.set(String(assessment.id), assessment));
  return Array.from(map.values());
}

function buildAssessmentEvents(course: Session, assessments: CourseAssessment[]): StudentCalendarEvent[] {
  return assessments.flatMap((assessment) => {
    const startsAt = parseLocalDateString(assessment.dueDate);
    if (!startsAt) return [];
    return [
      {
        id: `assessment-${course.id}-${assessment.id}`,
        type: mapEventTypeFromAssessment(assessment),
        title: assessment.title,
        courseId: course.id,
        courseTitle: course.title,
        startsAt,
        dateKey: toDateKey(startsAt),
        rawDate: assessment.dueDate,
      },
    ];
  });
}

function buildActivityEvents(course: Session, assignments: CourseAssignment[]): StudentCalendarEvent[] {
  return assignments.flatMap((assignment) => {
    const startsAt = parseLocalDateString(assignment.dueDate);
    if (!startsAt) return [];
    return [
      {
        id: `activity-${course.id}-${assignment.id}`,
        type: 'activity',
        title: assignment.title,
        courseId: course.id,
        courseTitle: course.title,
        startsAt,
        dateKey: toDateKey(startsAt),
        rawDate: assignment.dueDate,
        description: assignment.description,
      },
    ];
  });
}

export function getStudentCalendarEventMeta(
  type: StudentCalendarEventType,
  attendanceStatus?: AttendanceStatus
) {
  if (type === 'attendance') {
    const status = String(attendanceStatus || 'present').toLowerCase() as AttendanceStatus;
    const attendanceMeta: Record<AttendanceStatus, { label: string; chipClass: string; dotClass: string; badgeClass: string }> = {
      present: {
        label: 'Attendance',
        chipClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
        dotClass: 'bg-emerald-500',
        badgeClass: 'bg-emerald-100 text-emerald-900',
      },
      late: {
        label: 'Attendance',
        chipClass: 'bg-amber-100 text-amber-900 border-amber-200',
        dotClass: 'bg-amber-500',
        badgeClass: 'bg-amber-100 text-amber-900',
      },
      absent: {
        label: 'Attendance',
        chipClass: 'bg-rose-100 text-rose-900 border-rose-200',
        dotClass: 'bg-rose-500',
        badgeClass: 'bg-rose-100 text-rose-900',
      },
      excused: {
        label: 'Attendance',
        chipClass: 'bg-sky-100 text-sky-900 border-sky-200',
        dotClass: 'bg-sky-500',
        badgeClass: 'bg-sky-100 text-sky-900',
      },
    };
    return attendanceMeta[status] || attendanceMeta.present;
  }

  const typeMeta: Record<Exclude<StudentCalendarEventType, 'attendance'>, { label: string; chipClass: string; dotClass: string; badgeClass: string }> = {
    quiz: {
      label: 'Quiz',
      chipClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      dotClass: 'bg-emerald-500',
      badgeClass: 'bg-emerald-100 text-emerald-900',
    },
    exam: {
      label: 'Exam',
      chipClass: 'bg-violet-100 text-violet-900 border-violet-200',
      dotClass: 'bg-violet-500',
      badgeClass: 'bg-violet-100 text-violet-900',
    },
    activity: {
      label: 'Activity',
      chipClass: 'bg-amber-100 text-amber-900 border-amber-200',
      dotClass: 'bg-amber-500',
      badgeClass: 'bg-amber-100 text-amber-900',
    },
  };

  return typeMeta[type];
}

export function formatStudentCalendarDateTime(date: Date) {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatStudentCalendarDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function useStudentCalendarEvents() {
  const { sessions } = useSession();
  const { user } = useAuth();
  const studentId = resolveEnrollmentStudentId(user);
  const { attendanceEvents } = useAttendanceCalendar(studentId);
  const [realtimeAssessmentsByCourse, setRealtimeAssessmentsByCourse] = useState<Record<string, CourseAssessment[]>>({});

  const enrolledCourses = useMemo(
    () =>
      sessions.filter(
        (session) =>
          session.type === 'course' &&
          (session.enrolledStudents ?? []).some((id) => String(id) === String(studentId))
      ),
    [sessions, studentId]
  );

  const courseIds = useMemo(
    () => enrolledCourses.map((course) => String(course.id)).sort(),
    [enrolledCourses]
  );
  const courseIdsKey = courseIds.join('|');

  useEffect(() => {
    if (!courseIds.length) {
      setRealtimeAssessmentsByCourse({});
      return;
    }

    const unsubscribers = courseIds.map((courseId) =>
      onSnapshot(collection(db, 'courses', courseId, 'exams'), (snapshot) => {
        const rows = snapshot.docs
          .map((docSnap) => {
            const mapped = mapRealtimeAssessmentDoc({
              id: docSnap.id,
              ...docSnap.data(),
            });
            return mapped && mapped.dueDate ? mapped : mapped;
          })
          .filter(Boolean) as CourseAssessment[];

        setRealtimeAssessmentsByCourse((prev) => ({
          ...prev,
          [courseId]: rows,
        }));
      })
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [courseIdsKey]);

  const events = useMemo(() => {
    const rows: StudentCalendarEvent[] = [];

    enrolledCourses.forEach((course) => {
      const mergedAssessments = mergeAssessments(
        course.assessments || [],
        realtimeAssessmentsByCourse[String(course.id)] || []
      );

      rows.push(...buildAssessmentEvents(course, mergedAssessments));
      rows.push(...buildActivityEvents(course, course.courseAssignments || []));
    });

    attendanceEvents.forEach((event) => {
      const startsAt = parseLocalDateString(event.date);
      if (!startsAt) return;
      rows.push({
        id: `attendance-${event.id}`,
        type: 'attendance',
        title: 'Attendance',
        courseId: event.courseId,
        courseTitle: event.courseName || event.course || 'Course',
        startsAt,
        dateKey: toDateKey(startsAt),
        rawDate: event.date,
        attendanceStatus: event.status,
        scannedByProfessor: event.scannedByProfessor,
        timeLabel: event.time,
      });
    });

    rows.sort((a, b) => {
      const diff = a.startsAt.getTime() - b.startsAt.getTime();
      if (diff !== 0) return diff;
      return a.title.localeCompare(b.title);
    });

    return rows;
  }, [attendanceEvents, enrolledCourses, realtimeAssessmentsByCourse]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, StudentCalendarEvent[]>();
    events.forEach((event) => {
      const existing = map.get(event.dateKey) || [];
      existing.push(event);
      map.set(event.dateKey, existing);
    });
    return map;
  }, [events]);

  const upcomingEvents = useMemo(() => {
    const today = startOfDay(new Date()).getTime();
    return events.filter((event) => startOfDay(event.startsAt).getTime() >= today);
  }, [events]);

  return {
    studentId,
    events,
    eventsByDate,
    upcomingEvents,
  };
}
