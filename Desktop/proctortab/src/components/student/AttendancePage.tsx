import { useEffect, useMemo } from 'react';
import { useAttendanceCalendar } from '@/hooks/useAttendanceCalendar';
import { useAuth } from '@/hooks/useAuth';
import { resolveEnrollmentStudentId } from '@/utils/studentEnrollmentId';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Clock, X, Calendar, Book } from 'lucide-react';

export const AttendancePage = () => {
  const { user } = useAuth();
  const studentId = resolveEnrollmentStudentId(user);
  const { attendanceEvents, isLoading } = useAttendanceCalendar(studentId);

  const storedProfile = JSON.parse(localStorage.getItem('userProfile') || '{}');
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const displayName = storedProfile?.name || storedUser?.name || 'Student';

  // Calculate totals
  const totals = useMemo(() => {
    const present = attendanceEvents.filter(e => e.status === 'present').length;
    const late = attendanceEvents.filter(e => e.status === 'late').length;
    const absent = attendanceEvents.filter(e => e.status === 'absent').length;
    return { present, late, absent };
  }, [attendanceEvents]);

  // Calculate per-subject breakdown
  const subjectBreakdown = useMemo(() => {
    const subjectMap = new Map<string, { present: number; late: number; absent: number }>();
    
    attendanceEvents.forEach(event => {
      const subjectName = event.courseName || event.course || 'Unknown';
      if (!subjectMap.has(subjectName)) {
        subjectMap.set(subjectName, { present: 0, late: 0, absent: 0 });
      }
      const counts = subjectMap.get(subjectName)!;
      if (event.status === 'present') counts.present++;
      else if (event.status === 'late') counts.late++;
      else if (event.status === 'absent') counts.absent++;
    });

    return Array.from(subjectMap.entries()).map(([subject, counts]) => ({
      subject,
      ...counts,
      total: counts.present + counts.late + counts.absent
    }));
  }, [attendanceEvents]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">Loading attendance data...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Attendance Summary – {displayName}
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Present Card */}
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-500 text-white">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-700">{totals.present}</p>
                <p className="text-sm font-medium text-green-600">PRESENT</p>
                <p className="text-xs text-green-500">Records</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Late Card */}
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-orange-700">{totals.late}</p>
                <p className="text-sm font-medium text-orange-600">LATE</p>
                <p className="text-xs text-orange-500">Records</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Absent Card */}
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500 text-white">
                <X className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-700">{totals.absent}</p>
                <p className="text-sm font-medium text-red-600">ABSENT</p>
                <p className="text-xs text-red-500">Records</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar Card (visual only) */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-500 text-white">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-700">{attendanceEvents.length}</p>
                <p className="text-sm font-medium text-blue-600">TOTAL</p>
                <p className="text-xs text-blue-500">Records</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject Attendance Section */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Book className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-lg font-bold">Subject Attendance</h2>
          </div>

          {subjectBreakdown.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No attendance records found yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">SUBJECT</th>
                    <th className="text-center py-3 px-4 font-semibold text-green-600">PRESENT</th>
                    <th className="text-center py-3 px-4 font-semibold text-orange-600">LATE</th>
                    <th className="text-center py-3 px-4 font-semibold text-red-600">ABSENT</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectBreakdown.map((row, index) => (
                    <tr key={index} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4 font-medium">{row.subject}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-700 font-semibold">
                          {row.present}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-700 font-semibold">
                          {row.late}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-700 font-semibold">
                          {row.absent}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
