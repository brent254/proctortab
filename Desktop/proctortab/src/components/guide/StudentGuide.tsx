import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, BookOpen, Calendar, User, QrCode, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export function StudentGuide() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold mb-2">Student Guide</h1>
        <p className="text-muted-foreground">
          Welcome to ProctorTab! This guide will help you use the system effectively.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Getting Started
          </CardTitle>
          <CardDescription>
            Learn the basics of using ProctorTab as a student
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Complete Your Profile</h3>
            <p className="text-sm text-muted-foreground">
              Go to the "Profile" section and fill in your name, student number, email, course, and year.
              This information is required to generate your attendance QR code.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Set Your Profile Picture</h3>
            <p className="text-sm text-muted-foreground">
              In your profile, click on the circular icon to choose a profile picture. You can select from
              predefined avatars or upload your own photo. This helps your professor recognize you.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Get Your QR Code</h3>
            <p className="text-sm text-muted-foreground">
              Once your profile is complete, your attendance QR code will appear in the profile section.
              Download it and keep it accessible for class attendance.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            My Courses
          </CardTitle>
          <CardDescription>
            Managing your enrolled courses
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Viewing Your Courses</h3>
            <p className="text-sm text-muted-foreground">
              Go to "My Courses" to see all courses you're enrolled in. Click on a course to view its details,
              including materials, assessments, and announcements.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Course Materials</h3>
            <p className="text-sm text-muted-foreground">
              Access course materials in the "Modules" tab. Your professor may upload lecture notes,
              presentations, and other resources here.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Course Announcements</h3>
            <p className="text-sm text-muted-foreground">
              Check the "Announcements" tab for important updates from your professor. This includes
              schedule changes, exam reminders, and other course-related information.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Attendance
          </CardTitle>
          <CardDescription>
            How to mark your attendance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Have Your QR Code Ready</h3>
            <p className="text-sm text-muted-foreground">
              Before each class, make sure you have your QR code accessible. You can show it from your
              phone or a printed copy.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Scanning Process</h3>
            <p className="text-sm text-muted-foreground">
              Your professor will scan your QR code using the ProctorTab system. This automatically records
              your attendance for that session.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Viewing Your Attendance</h3>
            <p className="text-sm text-muted-foreground">
              You can view your attendance records in each course's "Attendance" tab. This shows you
              which sessions you've attended and any absences.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Assessments & Exams
          </CardTitle>
          <CardDescription>
            Taking assessments and exams
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Finding Assessments</h3>
            <p className="text-sm text-muted-foreground">
              Go to a course and click on the "Assessments" tab to see all available quizzes, exams, and
              activities. Check due dates and time limits.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Taking an Exam</h3>
            <p className="text-sm text-muted-foreground">
              Click "Start" on an available exam. The system will monitor your activity during the exam.
              Make sure you have a stable internet connection and don't switch tabs.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Submitting Your Work</h3>
            <p className="text-sm text-muted-foreground">
              Complete all questions and submit before the time limit. Your answers are automatically
              saved when you submit. You can view your scores after grading.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Calendar
          </CardTitle>
          <CardDescription>
            Keeping track of your schedule
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Viewing Events</h3>
            <p className="text-sm text-muted-foreground">
              The calendar shows all your upcoming events including exams, quizzes, activities, and
              attendance sessions. Click on a date to see what's scheduled.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Event Details</h3>
            <p className="text-sm text-muted-foreground">
              Click on an event to see more details. For assessments, you can click "View" to go directly
              to the course and take the assessment.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Tips for Success
          </CardTitle>
          <CardDescription>
            Best practices for using ProctorTab effectively
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Complete your profile before your first class to get your QR code</li>
            <li>• Check your calendar regularly for upcoming exams and deadlines</li>
            <li>• Keep your QR code accessible on your phone for quick scanning</li>
            <li>• Don't switch tabs during exams - this may be flagged as suspicious activity</li>
            <li>• Submit assessments before the deadline to avoid penalties</li>
            <li>• Check course announcements for important updates from your professor</li>
            <li>• Review your scores and feedback to improve your performance</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
