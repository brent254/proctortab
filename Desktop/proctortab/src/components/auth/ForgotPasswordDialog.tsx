import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { auth } from '@/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

type Step = 'email' | 'sent' | 'done';

interface ForgotPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ForgotPasswordDialog({ open, onOpenChange }: ForgotPasswordDialogProps) {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const canSubmitEmail = useMemo(() => email.trim().length > 0, [email]);

  const resetState = () => {
    setStep('email');
    setEmail('');
    setLoading(false);
    setError(null);
    setInfo(null);
  };

  const close = () => {
    onOpenChange(false);
    window.setTimeout(resetState, 0);
  };

  useEffect(() => {
    // Remove URL parameters for Firebase-based reset (no longer needed)
    const url = new URL(window.location.href);
    url.searchParams.delete('mode');
    url.searchParams.delete('oobCode');
    url.searchParams.delete('apiKey');
    url.searchParams.delete('lang');
    url.searchParams.delete('continueUrl');
    window.history.replaceState({}, '', url.toString());
  }, []);

  const requestCode = async () => {
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setStep('sent');
      setInfo('A password reset link has been sent to your email. Please check your inbox (and spam folder). Click the link in the email to reset your password.');
    } catch (e: any) {
      console.error('Password reset error:', e);
      setError(e.message || 'Failed to send password reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : close())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Forgot password</DialogTitle>
          <DialogDescription>
            {step === 'email'
              ? 'Enter the email used in your account. We will send you a password reset link.'
              : step === 'sent'
                ? 'Check your email for the password reset link.'
                : 'Done.'}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</div>
        ) : null}
        {info ? (
          <div className="rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-700">{info}</div>
        ) : null}

        {step === 'email' ? (
          <div className="space-y-3">
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
                setInfo(null);
              }}
              disabled={loading}
            />
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => void requestCode()} disabled={loading || !canSubmitEmail}>
                {loading ? 'Sending...' : 'Send reset email'}
              </Button>
              <Button variant="outline" onClick={close} disabled={loading}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {step === 'sent' ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => void requestCode()} disabled={loading || !canSubmitEmail}>
                {loading ? 'Sending...' : 'Resend email'}
              </Button>
              <Button variant="outline" onClick={close} disabled={loading}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        {step === 'done' ? (
          <div className="space-y-3">
            <Button className="w-full" onClick={close}>
              Back to login
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
