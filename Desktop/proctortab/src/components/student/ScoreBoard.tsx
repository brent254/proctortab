import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trophy, FileText, Clock, Search, Filter } from 'lucide-react';
import { useSession } from '@/hooks/useSession';
import { useAuth } from '@/hooks/useAuth';
import { resolveEnrollmentStudentId } from '@/utils/studentEnrollmentId';
import type { Session, CourseAssessment } from '@/context/SessionContext';

interface ScoreBoardProps {
  onNavigate?: (tab: string) => void;
}

export const ScoreBoard = ({ onNavigate }: ScoreBoardProps) => {
  const { sessions } = useSession();
  const { user } = useAuth();
  const studentId = resolveEnrollmentStudentId(user);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'quiz'>('all');

  // Get enrolled courses
  const enrolledCourses = useMemo(() => {
    if (!studentId) return [];
    const sid = String(studentId);
    return sessions.filter(
      (s) => s.type === 'course' && (s.enrolledStudents ?? []).some((id) => String(id) === sid)
    );
  }, [sessions, studentId]);

  // Build assessment list with scores
  const assessments = useMemo(() => {
    const list: Array<{
      id: string;
      courseId: string;
      courseCode: string;
      courseTitle: string;
      title: string;
      type: string;
      dueDate: string;
      score: number | null;
      maxScore: number;
      status: 'Passed' | 'Failed' | 'Pending' | 'Late';
    }> = [];

    enrolledCourses.forEach((course) => {
      const courseAssessments = course.assessments || [];
      courseAssessments.forEach((assessment) => {
        const sub = (assessment.submissions || []).find((s) => String(s.studentId) === String(studentId));
        const score = sub?.score;
        const maxScore = assessment.maxScore || 100;
        
        let status: 'Passed' | 'Failed' | 'Pending' | 'Late' = 'Pending';
        if (score !== null) {
          const percentage = (score / maxScore) * 100;
          if (percentage >= (assessment.passingScore || 60)) {
            status = 'Passed';
          } else {
            status = 'Failed';
          }
        } else if (assessment.dueDate && new Date(assessment.dueDate) < new Date()) {
          status = 'Late';
        }

        list.push({
          id: assessment.id,
          courseId: String(course.id),
          courseCode: (course as any).code || (course as any).name?.substring(0, 3).toUpperCase() || 'CRS',
          courseTitle: (course as any).name || 'Course',
          title: assessment.title,
          type: assessment.assessmentType || 'exam',
          dueDate: assessment.dueDate || '',
          score,
          maxScore,
          status,
        });
      });
    });

    // Sort by due date (most recent first)
    return list.sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      return dateB - dateA;
    });
  }, [enrolledCourses, studentId]);

  // Filter assessments
  const filteredAssessments = useMemo(() => {
    return assessments.filter((assessment) => {
      // Filter by type
      if (filterType === 'quiz' && assessment.type !== 'quiz') {
        return false;
      }

      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          assessment.title.toLowerCase().includes(query) ||
          assessment.courseTitle.toLowerCase().includes(query) ||
          assessment.courseCode.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [assessments, searchQuery, filterType]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Passed':
        return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      case 'Failed':
        return 'bg-rose-100 text-rose-900 border-rose-200';
      case 'Late':
        return 'bg-amber-100 text-amber-900 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-900 border-slate-200';
    }
  };

  const getAssessmentIcon = (type: string) => {
    return type === 'quiz' ? <FileText className="h-5 w-5" /> : <Trophy className="h-5 w-5" />;
  };

  const handleViewAssessment = (courseId: string) => {
    sessionStorage.setItem('courseDetailsInitialTab', 'exams');
    onNavigate?.('my-courses');
    window.setTimeout(() => {
      window.location.hash = `course=${courseId}`;
    }, 0);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Score Board
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search assessments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                All
              </Button>
              <Button
                variant={filterType === 'quiz' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('quiz')}
              >
                Quiz
              </Button>
            </div>
          </div>

          {/* Assessment Timeline */}
          <div className="space-y-3">
            {filteredAssessments.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No assessments found.
              </p>
            ) : (
              filteredAssessments.map((assessment) => (
                <Card key={assessment.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 flex-1 gap-3">
                        <div className="flex shrink-0 items-center justify-center rounded-lg bg-primary/10 p-2">
                          {getAssessmentIcon(assessment.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {assessment.courseCode}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {assessment.type === 'quiz' ? 'Quiz' : 'Exam'}
                            </Badge>
                          </div>
                          <h3 className="mt-1 font-semibold leading-tight">{assessment.title}</h3>
                          <p className="mt-1 text-sm text-muted-foreground">{assessment.courseTitle}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {assessment.dueDate
                                ? new Date(assessment.dueDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })
                                : 'No due date'}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 sm:ml-4">
                        <Badge className={`${getStatusColor(assessment.status)} border`}>
                          {assessment.status}
                        </Badge>
                        {assessment.score !== null ? (
                          <div className="text-right">
                            <p className="text-2xl font-bold">
                              {assessment.score}
                              <span className="text-sm font-normal text-muted-foreground">/{assessment.maxScore}</span>
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Not submitted</p>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewAssessment(assessment.courseId)}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
