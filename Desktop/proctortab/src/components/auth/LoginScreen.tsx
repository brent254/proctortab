import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "@/firebase";
import { doc, getDoc, addDoc, collection, serverTimestamp, query, where, getDocs } from "firebase/firestore";
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserRole } from '@/types';
import { isValidStudentNumber } from '@/utils/generateStudentNumber';
import { Eye, EyeOff } from 'lucide-react';
import { ForgotPasswordDialog } from './ForgotPasswordDialog';

interface LoginScreenProps {
  onLogin: (username: string, role: UserRole) => void;
  onSwitchToRegister: () => void;
}

export const LoginScreen = ({ onLogin, onSwitchToRegister }: LoginScreenProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const normalizeRole = (role: unknown): UserRole => {
    const r = String(role || '').toLowerCase().trim();
    if (r === 'prof' || r === 'professor' || r === 'teacher' || r === 'instructor') return 'professor';
    return 'student';
  };

  /**
   * Looks up email by student number from Firestore
   */
  const getEmailByStudentNumber = async (studentNumber: string): Promise<string | null> => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('studentNumber', '==', studentNumber));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data().email;
      }
      return null;
    } catch (error) {
      console.error('Error looking up student number:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let emailToUse = username;

      // Check if input is a student number instead of email
      if (isValidStudentNumber(username)) {
        const lookedUpEmail = await getEmailByStudentNumber(username);
        if (!lookedUpEmail) {
          setError('Student number not found');
          setLoading(false);
          return;
        }
        emailToUse = lookedUpEmail;
      }

      const userCredential = await signInWithEmailAndPassword(
        auth,
        emailToUse,
        password
      );

      const uid = userCredential.user.uid;

      const userDoc = await getDoc(doc(db, "users", uid));
      if (!userDoc.exists()) {
        setError("User profile not found in database");
        setLoading(false);
        return;
      }

      const userData = userDoc.data();
      const actualRole = normalizeRole(userData.role || "student");

      // Enforce "login portal" selection:
      // If user picked Student login, they can't login with a Professor account (and vice versa).
      if (actualRole !== selectedRole) {
        setError(
          `Wrong account type selected. This account is a ${actualRole}. Please select ${actualRole} login.`
        );
        try {
          await signOut(auth);
        } catch {
          // ignore
        }
        setLoading(false);
        return;
      }

      const safeUser = {
        uid: uid,
        name: userData.name || userCredential.user.displayName || userCredential.user.email,
        email: userCredential.user.email,
        studentNumber: userData.studentNumber || '',
        course: userData.course || '',
        year: userData.year || '',
        role: actualRole
      };

      // SAVE COMPLETE USER DATA LOCALLY (with all profile info)
      // This ensures profile pages load correctly without additional Firestore calls
      localStorage.setItem("user", JSON.stringify(safeUser));
      
      // CLEAR OLD CACHED PROFILE DATA - always use data from Firestore via the 'user' object
      localStorage.removeItem("userProfile");

      // FIREBASE LOG (PERMANENT LOGS)
      await addDoc(collection(db, "tab_logs"), {
        userId: uid,
        user: safeUser.name,
        role: safeUser.role,
        event: "login",
        timestamp: serverTimestamp(),
      });

      console.log("LOCALSTORAGE USER:", JSON.parse(localStorage.getItem("user") || "{}"));
      // send to app
      onLogin(safeUser.name, safeUser.role);

    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle specific Firebase errors
      if (error.code === 'auth/user-not-found') {
        setError('Invalid email or student number');
      } else if (error.code === 'auth/wrong-password') {
        setError('Invalid password');
      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email or student number format');
      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many failed login attempts. Please try again later.');
      } else {
        setError(error.message || 'Login failed. Please try again.');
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
      <Card className="w-full max-w-md mt-40 border-0 bg-white/90 backdrop-blur-md shadow-2xl rounded-3xl">
        <CardHeader className="text-center space-y-2 pb-6">
          <CardTitle className="text-3xl font-bold text-primary">ProctorTab</CardTitle>
          <CardDescription className="text-base text-muted-foreground font-medium">
            Online Proctoring System
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Login as</p>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={selectedRole === 'student' ? 'default' : 'outline'}
                  onClick={() => setSelectedRole('student')}
                  disabled={loading}
                >
                  Student
                </Button>
                <Button
                  type="button"
                  variant={selectedRole === 'professor' ? 'default' : 'outline'}
                  onClick={() => setSelectedRole('professor')}
                  disabled={loading}
                >
                  Professor
                </Button>
              </div>
            </div>
            <div>
              <Input
                type="text"
                placeholder="Email or Student Number"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                disabled={loading}
                required
              />
            </div>
            
            <div>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs text-muted-foreground hover:text-foreground underline disabled:opacity-50"
                  disabled={loading}
                >
                  Forgot password?
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </Button>
            <button
              type="button"
              onClick={onSwitchToRegister}
              className="text-sm text-muted-foreground hover:text-foreground underline w-full text-center block mt-2 disabled:opacity-50"
              disabled={loading}
            >
              Create an Account
            </button>
          </form>
        </CardContent>
      </Card>

      <ForgotPasswordDialog open={forgotOpen} onOpenChange={setForgotOpen} />
    </div>
  );
};
