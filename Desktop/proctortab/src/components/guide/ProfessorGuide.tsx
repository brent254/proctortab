import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Users, BarChart3, Settings, QrCode, CheckCircle, AlertCircle } from 'lucide-react';

export function ProfessorGuide() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold mb-2">Professor Guide</h1>
        <p className="text-muted-foreground">
          Welcome to ProctorTab! This guide will help you use the system effectively.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Getting Started
          </CardTitle>
          <CardDescription>
            Learn the basics of using ProctorTab as a professor
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Dashboard Overview</h3>
            <p className="text-sm text-muted-foreground">
              Your dashboard shows you an overview of your courses, active sessions, and recent activity.
              This is your main hub for managing everything.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Creating Courses</h3>
            <p className="text-sm text-muted-foreground">
              Go to the "Courses" section to create new courses. You can add course details like name,
              description, and schedule. Students can then enroll in your courses.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Managing Students</h3>
            <p className="text-sm text-muted-foreground">
              View your enrolled students in each course. You can see their profiles and track their
              progress through assessments and activities.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Attendance System
          </CardTitle>
          <CardDescription>
            How to take attendance using QR codes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Student QR Codes</h3>
            <p className="text-sm text-muted-foreground">
              Each student generates a unique QR code in their profile. This code contains their student
              information and is used for attendance tracking.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Scanning Attendance</h3>
            <p className="text-sm text-muted-foreground">
              Use the camera scanner to scan student QR codes. The system will automatically record
              their attendance for the current session. Make sure students have their QR codes ready.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Viewing Attendance Records</h3>
            <p className="text-sm text-muted-foreground">
              Access attendance records for each course in the course details. You can see who attended
              each session and export reports if needed.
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
            Creating and managing assessments
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. Creating Assessments</h3>
            <p className="text-sm text-muted-foreground">
              In each course, you can create different types of assessments: quizzes, exams, and activities.
              Set the due date, time limit, and other parameters as needed.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Monitoring Active Sessions</h3>
            <p className="text-sm text-muted-foreground">
              When an exam is active, you can monitor students in real-time. The system tracks tab switching
              and other activities to ensure academic integrity.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">3. Grading</h3>
            <p className="text-sm text-muted-foreground">
              View student submissions and grade them. The system automatically records scores and
              generates reports for you to review.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Reports & Analytics
          </CardTitle>
          <CardDescription>
            Understanding your course performance data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">1. View Reports</h3>
            <p className="text-sm text-muted-foreground">
              Access the "View Reports" section to see overall performance across all your courses.
              This includes attendance rates, assessment scores, and student engagement.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">2. Course-Specific Analytics</h3>
            <p className="text-sm text-muted-foreground">
              Each course has detailed analytics showing individual student performance, class averages,
              and trends over time.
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
            <li>• Always remind students to complete their profiles before the first class</li>
            <li>• Test the QR scanner before each session to ensure it works properly</li>
            <li>• Set clear due dates and time limits for assessments</li>
            <li>• Use announcements to communicate important updates to students</li>
            <li>• Regularly check attendance reports to identify at-risk students</li>
            <li>• Keep your course materials organized for easy student access</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
