import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowLeft, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast.success('Password reset email sent!');
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#065F2A] via-[#0B7A3B] to-[#B8E620] relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-[#B8E620]/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#D1FAE5]/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md mx-4 relative z-10">
        <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-[#0B7A3B] p-6 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[#B8E620]/10" />
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto mb-3 bg-white rounded-full flex items-center justify-center shadow-lg">
                <Mail className="w-8 h-8 text-[#0B7A3B]" />
              </div>
              <h1 className="text-xl font-bold text-white">Reset Password</h1>
              <p className="text-[#B8E620] text-sm mt-1">De-Best Gloryland School</p>
            </div>
          </div>

          <div className="p-8">
            {sent ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 mx-auto bg-[#D1FAE5] rounded-full flex items-center justify-center">
                  <Mail className="w-8 h-8 text-[#0B7A3B]" />
                </div>
                <h3 className="text-lg font-semibold text-[#111827]">Check Your Email</h3>
                <p className="text-sm text-[#4B5563]">
                  We've sent a password reset link to <strong>{email}</strong>. Please check your inbox and follow the instructions.
                </p>
                <Button
                  onClick={() => navigate('/login')}
                  className="bg-[#0B7A3B] hover:bg-[#065F2A] text-white"
                >
                  Back to Login
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <p className="text-sm text-[#4B5563]">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-[#111827] font-medium">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@debestgloryland.edu"
                    className="h-11 border-[#0B7A3B]/20 focus:border-[#0B7A3B] focus:ring-[#0B7A3B]/20 bg-[#F8FAF9]"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 bg-[#0B7A3B] hover:bg-[#065F2A] text-white font-semibold rounded-xl"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </Button>
              </form>
            )}

            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 mt-6 text-sm text-[#0B7A3B] hover:text-[#065F2A] font-medium mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
