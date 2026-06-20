import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, CalendarDays } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  formatStudentCalendarDate,
  formatStudentCalendarDateTime,
  getStudentCalendarEventMeta,
  toDateKey,
  useStudentCalendarEvents,
  type StudentCalendarEvent,
} from '@/hooks/useStudentCalendarEvents';

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function renderEventSubtitle(event: StudentCalendarEvent) {
  if (event.type === 'attendance') {
    return event.timeLabel
      ? `Recorded at ${event.timeLabel}${event.scannedByProfessor ? ` • ${event.scannedByProfessor}` : ''}`
      : `Attendance status logged${event.scannedByProfessor ? ` • ${event.scannedByProfessor}` : ''}`;
  }

  return `Due ${formatStudentCalendarDateTime(event.startsAt)}`;
}

interface CalendarPanelProps {
  onNavigate?: (tab: string) => void;
}

export const CalendarPanel = ({ onNavigate }: CalendarPanelProps) => {
  const { events, eventsByDate, upcomingEvents } = useStudentCalendarEvents();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(new Date()));
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const year = currentDate.getFullYear();
  const monthIndex = currentDate.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const todayKey = toDateKey(new Date());

  const selectedDate = useMemo(() => {
    const [selectedYear, selectedMonth, selectedDay] = selectedDateKey.split('-').map(Number);
    if (!selectedYear || !selectedMonth || !selectedDay) return new Date();
    return new Date(selectedYear, selectedMonth - 1, selectedDay);
  }, [selectedDateKey]);

  const selectedDayEvents = eventsByDate.get(selectedDateKey) || [];
  const currentMonthEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.startsAt.getFullYear() === year && event.startsAt.getMonth() === monthIndex
      ),
    [events, monthIndex, year]
  );

  useEffect(() => {
    if (eventsByDate.has(selectedDateKey)) return;
    if (eventsByDate.has(todayKey)) {
      setSelectedDateKey(todayKey);
      return;
    }
    if (upcomingEvents[0]?.dateKey) {
      setSelectedDateKey(upcomingEvents[0].dateKey);
    }
  }, [eventsByDate, selectedDateKey, todayKey, upcomingEvents]);

  const handleViewEvent = (event: StudentCalendarEvent) => {
    if (event.type === 'attendance') return;
    
    // Navigate to the course with the exams tab
    sessionStorage.setItem('courseDetailsInitialTab', 'exams');
    onNavigate?.('my-courses');
    window.setTimeout(() => {
      window.location.hash = `course=${event.courseId}`;
    }, 0);
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Student Calendar
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Track quizzes, activities, exams, and attendance in one place.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border bg-muted/20 px-3 py-2">
                <p className="text-lg font-bold">{currentMonthEvents.length}</p>
                <p className="text-[11px] text-muted-foreground">This month</p>
              </div>
              <div className="rounded-lg border bg-muted/20 px-3 py-2">
                <p className="text-lg font-bold">{upcomingEvents.length}</p>
                <p className="text-[11px] text-muted-foreground">Upcoming</p>
              </div>
              <div className="rounded-lg border bg-muted/20 px-3 py-2">
                <p className="text-lg font-bold">
                  {events.filter((event) => event.type === 'attendance').length}
                </p>
                <p className="text-[11px] text-muted-foreground">Attendance</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                {currentDate.toLocaleString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
              <p className="text-sm text-muted-foreground">
                Click any highlighted date to view all assessments and attendance records.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Prev
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
              >
                Today
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {(['quiz', 'activity', 'attendance', 'exam'] as const).map((type) => {
              const meta = getStudentCalendarEventMeta(type);
              return (
                <div
                  key={type}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${meta.chipClass}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                  {meta.label}
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-2 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {WEEK_DAYS.map((day) => (
                <div key={day} className="text-center">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstWeekday }).map((_, index) => (
                <div key={`blank-${index}`} className="min-h-[108px] rounded-xl border bg-muted/20" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, index) => {
                const day = index + 1;
                const cellDate = new Date(year, monthIndex, day);
                const dateKey = toDateKey(cellDate);
                const dayEvents = eventsByDate.get(dateKey) || [];
                const isToday = dateKey === todayKey;
                const isSelected = dateKey === selectedDateKey;
                const visibleMeta = Array.from(
                  new Map(
                    dayEvents.map((event) => [
                      `${event.type}-${event.attendanceStatus || ''}`,
                      getStudentCalendarEventMeta(event.type, event.attendanceStatus),
                    ])
                  ).values()
                );

                return (
                  <button
                    key={dateKey}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(dateKey);
                      setIsDialogOpen(true);
                    }}
                    className={`min-h-[108px] rounded-xl border p-2 text-left transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                        : dayEvents.length > 0
                          ? 'border-primary/30 bg-primary/5 hover:bg-primary/10'
                          : 'hover:bg-muted/40'
                    } ${isToday ? 'ring-2 ring-primary/30' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold">{day}</span>
                      {dayEvents.length > 0 ? (
                        <Badge variant="secondary" className="h-5 rounded-full px-1.5 text-[10px]">
                          {dayEvents.length}
                        </Badge>
                      ) : null}
                    </div>

                    {visibleMeta.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {visibleMeta.slice(0, 4).map((meta, metaIndex) => (
                          <span
                            key={`${dateKey}-${meta.label}-${metaIndex}`}
                            className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
                            title={meta.label}
                          />
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-2 space-y-1">
                      {dayEvents.slice(0, 2).map((event) => {
                        const meta = getStudentCalendarEventMeta(event.type, event.attendanceStatus);
                        return (
                          <div
                            key={event.id}
                            className={`truncate rounded-md border px-1.5 py-1 text-[10px] font-medium ${meta.chipClass}`}
                            title={`${meta.label} • ${event.title}`}
                          >
                            {meta.label === 'Attendance' ? `${meta.label}` : `${meta.label}: ${event.title}`}
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 ? (
                        <p className="text-[10px] text-muted-foreground">+{dayEvents.length - 2} more</p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formatStudentCalendarDate(selectedDate)}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {selectedDayEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No assessments or attendance records for this date yet.
              </p>
            ) : (
              selectedDayEvents.map((event) => {
                const meta = getStudentCalendarEventMeta(event.type, event.attendanceStatus);
                return (
                  <div
                    key={event.id}
                    className="rounded-xl border bg-card p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className={`${meta.badgeClass} border-0`}>
                            {event.type === 'attendance' && event.attendanceStatus
                              ? `${meta.label} • ${event.attendanceStatus}`
                              : meta.label}
                          </Badge>
                          <p className="font-semibold leading-snug">
                            {event.type === 'attendance' ? 'Attendance record' : event.title}
                          </p>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{event.courseTitle}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {renderEventSubtitle(event)}
                        </p>
                        {event.description ? (
                          <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">
                            {event.description}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {event.type === 'attendance' && event.timeLabel
                            ? `${formatStudentCalendarDate(event.startsAt)} • ${event.timeLabel}`
                            : formatStudentCalendarDateTime(event.startsAt)}
                        </div>
                        {event.type !== 'attendance' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewEvent(event)}
                          >
                            View
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
