import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  formatStudentCalendarDateTime,
  getStudentCalendarEventMeta,
  useStudentCalendarEvents,
} from '@/hooks/useStudentCalendarEvents';

interface StudentUpcomingEventsCardProps {
  onOpenCalendar?: () => void;
  compact?: boolean;
}

export function StudentUpcomingEventsCard({
  onOpenCalendar,
  compact,
}: StudentUpcomingEventsCardProps) {
  const { upcomingEvents } = useStudentCalendarEvents();
  const items = upcomingEvents.slice(0, compact ? 4 : 6);

  return (
    <Card className="border bg-card shadow-sm">
      <CardContent className={cn('space-y-4', compact ? 'p-4' : 'p-5')}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            <div>
              <h3 className={cn('font-bold tracking-tight', compact ? 'text-sm' : 'text-base')}>
                Upcoming Events
              </h3>
              <p className="text-xs text-muted-foreground">
                Calendar-synced due dates and attendance
              </p>
            </div>
          </div>

          <Badge variant="secondary">{upcomingEvents.length}</Badge>
        </div>

        {items.length === 0 ? (
          <p className={cn('text-muted-foreground', compact ? 'text-xs' : 'text-sm')}>
            No upcoming items yet. New instructor updates will appear here automatically.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((event) => {
              const meta = getStudentCalendarEventMeta(event.type, event.attendanceStatus);
              return (
                <div key={event.id} className="rounded-lg border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={`${meta.badgeClass} border-0`}>
                          {event.type === 'attendance' && event.attendanceStatus
                            ? `${meta.label} • ${event.attendanceStatus}`
                            : meta.label}
                        </Badge>
                        <p className={cn('truncate font-medium', compact ? 'text-xs' : 'text-sm')}>
                          {event.type === 'attendance' ? 'Attendance record' : event.title}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{event.courseTitle}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">
                      {event.type === 'attendance' && event.timeLabel
                        ? `${event.startsAt.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })} • ${event.timeLabel}`
                        : formatStudentCalendarDateTime(event.startsAt)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Button type="button" variant="outline" className="w-full" onClick={onOpenCalendar}>
          Open Calendar
        </Button>
      </CardContent>
    </Card>
  );
}
