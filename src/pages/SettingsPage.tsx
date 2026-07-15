import { useState, useEffect } from 'react';
import { getSettings, updateSettings, uploadSchoolLogo } from '@/services/settingsService';
import { getClasses, addClass, deleteClass } from '@/services/classService';
import { getDepartments, addDepartment, deleteDepartment } from '@/services/departmentService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import type { SchoolSettings, AcademicClass, Department } from '@/types';
import { Settings, GraduationCap, Building2, Clock, ImagePlus, Plus, Pencil, Trash2 } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Partial<SchoolSettings>>({
    schoolName: 'De-Best Gloryland School',
    address: '',
    phone: '',
    email: '',
    website: '',
    motto: '',
    checkInTime: '08:00',
    lateTime: '08:30',
    earlyExitTime: '14:00',
    currentSession: '',
    currentTerm: '',
    autoMarkAbsent: true,
    allowLateCheckIn: true,
    notifyParents: true,
    notifyMethod: 'sms',
  });
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [showClassDialog, setShowClassDialog] = useState(false);
  const [showDeptDialog, setShowDeptDialog] = useState(false);
  const [editingClass, setEditingClass] = useState<Partial<AcademicClass>>({});
  const [editingDept, setEditingDept] = useState<Partial<Department>>({});

  useEffect(() => {
    loadSettings();
    loadClasses();
    loadDepartments();
  }, []);

  const loadSettings = async () => {
    const data = await getSettings();
    if (data) setSettings(data);
  };

  const loadClasses = async () => {
    const data = await getClasses();
    setClasses(data);
  };

  const loadDepartments = async () => {
    const data = await getDepartments();
    setDepartments(data);
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await updateSettings(settings);
      toast.success('Settings saved');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadSchoolLogo(file);
      setSettings({ ...settings, logo: url });
      toast.success('Logo uploaded');
    } catch (error) {
      toast.error('Failed to upload logo');
    }
  };

  const handleAddClass = async () => {
    try {
      await addClass({
        ...editingClass,
        studentCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as AcademicClass);
      toast.success('Class added');
      setShowClassDialog(false);
      setEditingClass({});
      loadClasses();
    } catch (error) {
      toast.error('Failed to add class');
    }
  };

  const handleAddDept = async () => {
    try {
      await addDepartment({
        ...editingDept,
        staffCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Department);
      toast.success('Department added');
      setShowDeptDialog(false);
      setEditingDept({});
      loadDepartments();
    } catch (error) {
      toast.error('Failed to add department');
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!confirm('Delete this class?')) return;
    await deleteClass(id);
    toast.success('Class deleted');
    loadClasses();
  };

  const handleDeleteDept = async (id: string) => {
    if (!confirm('Delete this department?')) return;
    await deleteDepartment(id);
    toast.success('Department deleted');
    loadDepartments();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
          <Settings className="w-7 h-7 text-[#0B7A3B]" />
          Settings
        </h1>
        <p className="text-[#4B5563] mt-1">Configure De-Best Gloryland School system</p>
      </div>

      <Tabs defaultValue="school" className="space-y-6">
        <TabsList className="bg-white/80 backdrop-blur border border-[#0B7A3B]/10">
          <TabsTrigger value="school" className="data-[state=active]:bg-[#0B7A3B] data-[state=active]:text-white">School Info</TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-[#0B7A3B] data-[state=active]:text-white">Attendance</TabsTrigger>
          <TabsTrigger value="classes" className="data-[state=active]:bg-[#0B7A3B] data-[state=active]:text-white">Classes</TabsTrigger>
          <TabsTrigger value="departments" className="data-[state=active]:bg-[#0B7A3B] data-[state=active]:text-white">Departments</TabsTrigger>
        </TabsList>

        <TabsContent value="school">
          <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
            <CardHeader><CardTitle>School Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>School Name</Label><Input value={settings.schoolName || ''} onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })} /></div>
                <div className="space-y-2"><Label>Phone</Label><Input value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
                <div className="space-y-2"><Label>Email</Label><Input value={settings.email || ''} onChange={(e) => setSettings({ ...settings, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Website</Label><Input value={settings.website || ''} onChange={(e) => setSettings({ ...settings, website: e.target.value })} /></div>
                <div className="col-span-2 space-y-2"><Label>Address</Label><Input value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></div>
                <div className="col-span-2 space-y-2"><Label>Motto</Label><Input value={settings.motto || ''} onChange={(e) => setSettings({ ...settings, motto: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <Label>School Logo</Label>
                <div className="flex items-center gap-4">
                  {settings.logo && <img src={settings.logo} alt="Logo" className="w-16 h-16 object-contain rounded-lg border" />}
                  <Label className="cursor-pointer">
                    <Input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    <div className="flex items-center gap-2 px-4 py-2 border border-dashed border-[#0B7A3B]/30 rounded-lg text-sm text-[#0B7A3B] hover:bg-[#D1FAE5]/30 transition-colors">
                      <ImagePlus className="w-4 h-4" /> Upload Logo
                    </div>
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
            <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="w-5 h-5 text-[#0B7A3B]" /> Attendance Configuration</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Check-in Time</Label><Input type="time" value={settings.checkInTime || '08:00'} onChange={(e) => setSettings({ ...settings, checkInTime: e.target.value })} /></div>
                <div className="space-y-2"><Label>Late Time</Label><Input type="time" value={settings.lateTime || '08:30'} onChange={(e) => setSettings({ ...settings, lateTime: e.target.value })} /></div>
                <div className="space-y-2"><Label>Early Exit Time</Label><Input type="time" value={settings.earlyExitTime || '14:00'} onChange={(e) => setSettings({ ...settings, earlyExitTime: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Current Session</Label><Input value={settings.currentSession || ''} onChange={(e) => setSettings({ ...settings, currentSession: e.target.value })} placeholder="e.g. 2025/2026" /></div>
                <div className="space-y-2"><Label>Current Term</Label><Input value={settings.currentTerm || ''} onChange={(e) => setSettings({ ...settings, currentTerm: e.target.value })} placeholder="e.g. First Term" /></div>
              </div>
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-lg">
                  <Label>Auto-mark Absent</Label>
                  <Switch checked={settings.autoMarkAbsent ?? true} onCheckedChange={(v) => setSettings({ ...settings, autoMarkAbsent: v })} />
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-lg">
                  <Label>Allow Late Check-in</Label>
                  <Switch checked={settings.allowLateCheckIn ?? true} onCheckedChange={(v) => setSettings({ ...settings, allowLateCheckIn: v })} />
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-lg">
                  <Label>Notify Parents</Label>
                  <Switch checked={settings.notifyParents ?? true} onCheckedChange={(v) => setSettings({ ...settings, notifyParents: v })} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classes">
          <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><GraduationCap className="w-5 h-5 text-[#0B7A3B]" /> Classes</CardTitle>
              <Button size="sm" onClick={() => { setEditingClass({}); setShowClassDialog(true); }} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
                <Plus className="w-4 h-4 mr-1" /> Add Class
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {classes.map((cls) => (
                  <div key={cls.id} className="flex items-center justify-between p-4 bg-[#F8FAF9] rounded-lg">
                    <div>
                      <p className="font-medium text-[#111827]">{cls.name}</p>
                      <p className="text-xs text-[#4B5563]">{cls.level} - {cls.studentCount} students</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditingClass(cls); setShowClassDialog(true); }} className="h-8 w-8 p-0 text-[#F59E0B]"><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteClass(cls.id)} className="h-8 w-8 p-0 text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
              {classes.length === 0 && <p className="text-center text-[#4B5563] py-8">No classes yet</p>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments">
          <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5 text-[#0B7A3B]" /> Departments</CardTitle>
              <Button size="sm" onClick={() => { setEditingDept({}); setShowDeptDialog(true); }} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
                <Plus className="w-4 h-4 mr-1" /> Add Department
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {departments.map((dept) => (
                  <div key={dept.id} className="flex items-center justify-between p-4 bg-[#F8FAF9] rounded-lg">
                    <div>
                      <p className="font-medium text-[#111827]">{dept.name}</p>
                      <p className="text-xs text-[#4B5563]">{dept.code} - {dept.staffCount} staff</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setEditingDept(dept); setShowDeptDialog(true); }} className="h-8 w-8 p-0 text-[#F59E0B]"><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteDept(dept.id)} className="h-8 w-8 p-0 text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
              {departments.length === 0 && <p className="text-center text-[#4B5563] py-8">No departments yet</p>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button onClick={handleSaveSettings} disabled={loading} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
          {loading ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>

      <Dialog open={showClassDialog} onOpenChange={setShowClassDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingClass.id ? 'Edit' : 'Add'} Class</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={editingClass.name || ''} onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })} placeholder="e.g. Primary 1A" /></div>
            <div className="space-y-2"><Label>Level</Label><Input value={editingClass.level || ''} onChange={(e) => setEditingClass({ ...editingClass, level: e.target.value })} placeholder="e.g. Primary, JSS, SSS" /></div>
            <div className="space-y-2"><Label>Section</Label><Input value={editingClass.section || ''} onChange={(e) => setEditingClass({ ...editingClass, section: e.target.value })} placeholder="e.g. A, B, C" /></div>
            <div className="space-y-2"><Label>Room Number</Label><Input value={editingClass.roomNumber || ''} onChange={(e) => setEditingClass({ ...editingClass, roomNumber: e.target.value })} /></div>
            <div className="space-y-2"><Label>Capacity</Label><Input type="number" value={editingClass.capacity || ''} onChange={(e) => setEditingClass({ ...editingClass, capacity: Number(e.target.value) })} /></div>
            <Button onClick={handleAddClass} className="w-full bg-[#0B7A3B] hover:bg-[#065F2A]">{editingClass.id ? 'Update' : 'Add'} Class</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showDeptDialog} onOpenChange={setShowDeptDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingDept.id ? 'Edit' : 'Add'} Department</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={editingDept.name || ''} onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })} /></div>
            <div className="space-y-2"><Label>Code</Label><Input value={editingDept.code || ''} onChange={(e) => setEditingDept({ ...editingDept, code: e.target.value })} /></div>
            <div className="space-y-2"><Label>Description</Label><Input value={editingDept.description || ''} onChange={(e) => setEditingDept({ ...editingDept, description: e.target.value })} /></div>
            <Button onClick={handleAddDept} className="w-full bg-[#0B7A3B] hover:bg-[#065F2A]">{editingDept.id ? 'Update' : 'Add'} Department</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
