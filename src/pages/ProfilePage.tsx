import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { UserCircle, Mail, Shield, KeyRound, Save } from 'lucide-react';

export default function ProfilePage() {
  const { userData, updateUserProfile, changePassword } = useAuth();
  const [displayName, setDisplayName] = useState(userData?.displayName || '');
  const [phone, setPhone] = useState(userData?.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleUpdateProfile = async () => {
    setUpdating(true);
    try {
      await updateUserProfile({ displayName, phone });
      toast.success('Profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setChangingPw(true);
    try {
      await changePassword(newPassword);
      toast.success('Password changed');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
          <UserCircle className="w-7 h-7 text-[#0B7A3B]" />
          My Profile
        </h1>
        <p className="text-[#4B5563] mt-1">Manage your account settings</p>
      </div>

      {/* Profile Card */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-[#0B7A3B] flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-[#0B7A3B]/30">
              {userData?.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#111827]">{userData?.displayName || 'User'}</h2>
              <div className="flex items-center gap-4 mt-2 text-sm text-[#4B5563]">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {userData?.email}</span>
                <span className="flex items-center gap-1"><Shield className="w-4 h-4 text-[#0B7A3B]" /> <span className="capitalize">{userData?.role?.replace('_', ' ')}</span></span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Profile */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader><CardTitle>Edit Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Display Name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={userData?.email || ''} disabled className="bg-[#F8FAF9]" /></div>
            <div className="space-y-2"><Label>Role</Label><Input value={userData?.role?.replace('_', ' ') || ''} disabled className="bg-[#F8FAF9] capitalize" /></div>
          </div>
          <Button onClick={handleUpdateProfile} disabled={updating} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
            <Save className="w-4 h-4 mr-2" /> {updating ? 'Saving...' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader><CardTitle className="flex items-center gap-2"><KeyRound className="w-5 h-5 text-[#0B7A3B]" /> Change Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2"><Label>New Password</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /></div>
            <div className="space-y-2"><Label>Confirm Password</Label><Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></div>
          </div>
          <Button onClick={handleChangePassword} disabled={changingPw} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
            <KeyRound className="w-4 h-4 mr-2" /> {changingPw ? 'Changing...' : 'Change Password'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
