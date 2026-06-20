import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/firebase';
import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { isValidStudentNumber } from '@/utils/generateStudentNumber';
import { studentProfileDocId } from '@/utils/studentDirectory';

interface RegisterScreenProps {
  onSwitchToLogin: () => void;
  onRegisterSuccess?: (uid: string, name: string, role: string) => void;
}

export const RegisterScreen = ({ onSwitchToLogin, onRegisterSuccess }: RegisterScreenProps) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    studentNumber: '',
    course: '',
    year: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const validateForm = (): boolean => {
    if (!formData.fullName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email');
      return false;
    }
    if (!formData.studentNumber.trim()) {
      setError('Student number is required');
      return false;
    }
    if (!isValidStudentNumber(formData.studentNumber.trim())) {
      setError('Please enter a valid student number');
      return false;
    }
    if (!formData.course.trim()) {
      setError('Course is required');
      return false;
    }
    if (!formData.year.trim()) {
      setError('Year is required');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Check if student number is already registered (prevents duplicates).
      const studentNumber = formData.studentNumber.trim();
      const usersRef = collection(db, 'users');
      const existingSnap = await getDocs(query(usersRef, where('studentNumber', '==', studentNumber)));
      if (!existingSnap.empty) {
        setError('Student number is already registered');
        return;
      }

      // Create Firebase Authentication user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const uid = userCredential.user.uid;

      // Create Firestore user document with complete profile data
      await setDoc(doc(db, 'users', uid), {
        uid,
        name: formData.fullName,
        email: formData.email,
        studentNumber,
        course: formData.course,
        year: formData.year,
        role: 'student',
        createdAt: serverTimestamp(),
      });

      // Also save to student_profiles collection for course roster visibility
      // Save with both UID and email as keys to ensure visibility regardless of enrollment ID
      await Promise.all([
        setDoc(doc(db, 'student_profiles', studentProfileDocId(uid)), {
          name: formData.fullName,
          email: formData.email,
          studentNumber,
          course: formData.course,
          year: formData.year,
          uid,
        }),
        setDoc(doc(db, 'student_profiles', studentProfileDocId(formData.email)), {
          name: formData.fullName,
          email: formData.email,
          studentNumber,
          course: formData.course,
          year: formData.year,
          uid,
        }),
      ]);

      // CLEAR OLD CACHED PROFILE DATA to prevent wrong user data being shown
      localStorage.removeItem('userProfile');

      // Notify parent component of successful registration
      if (onRegisterSuccess) {
        onRegisterSuccess(uid, formData.fullName, 'student');
      } else {
        // Fallback: switch to login
        alert('Registration successful! Please log in.');
        onSwitchToLogin();
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/email-already-in-use') {
        setError('This email is already registered');
      } else if (error.code === 'auth/weak-password') {
        setError('Password is too weak');
      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email address');
      } else {
        setError(error.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-top"
      style={{ backgroundImage: "url('/3.png')" }}
    >
      <Card className="w-full max-w-md mt-20 border-0 bg-white/90 backdrop-blur-md shadow-2xl rounded-3xl">
        <CardHeader className="text-center space-y-2 pb-6">
          <CardTitle className="text-3xl font-bold text-primary">ProctorTab</CardTitle>
          <CardDescription className="text-base text-muted-foreground font-medium">
            Create Student Account
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Input
                type="text"
                name="studentNumber"
                placeholder="Student Number"
                value={formData.studentNumber}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <select
                name="course"
                value={formData.course}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                required
              >
                <option value="">Select Course</option>
                <option value="BSIT">BSIT</option>
              </select>
            </div>

            <div>
              <select
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                required
              >
                <option value="">Select Year</option>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <Input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register'}
            </Button>

            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-sm text-muted-foreground hover:text-foreground underline w-full text-center block mt-2"
              disabled={loading}
            >
              Back to Login
            </button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
