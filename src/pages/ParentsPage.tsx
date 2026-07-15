import { useState, useEffect, useCallback } from 'react';
import { getParents, addParent, updateParent, deleteParent } from '@/services/parentService';
import { getAllStudents } from '@/services/studentService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { Parent, Student, QueryDocumentSnapshot } from '@/types';
import { Search, Plus, Pencil, Trash2, Eye, UserPlus, Link2 } from 'lucide-react';

export default function ParentsPage() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [formData, setFormData] = useState<Partial<Parent>>({
    firstName: '', lastName: '', fullName: '', phone: '', email: '',
    whatsappNumber: '', emergencyContact: '', emergencyPhone: '', address: '', childrenIds: [], childrenNames: [],
  });

  const loadParents = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const { parents: data, lastDoc: last } = await getParents({
        search: search || undefined,
        pageSize: 25,
        lastDoc: reset ? null : lastDoc,
      });
      setParents(reset ? data : [...parents, ...data]);
      setLastDoc(last);
    } catch (error) {
      toast.error('Failed to load parents');
    } finally {
      setLoading(false);
    }
  }, [search, lastDoc, parents]);

  useEffect(() => {
    loadStudents();
    loadParents(true);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => loadParents(true), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const loadStudents = async () => {
    const data = await getAllStudents();
    setStudents(data);
  };

  const handleAdd = async () => {
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      await addParent({
        ...formData,
        fullName,
        childrenIds: selectedStudents,
        childrenNames: students.filter((s) => selectedStudents.includes(s.id)).map((s) => s.fullName),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Omit<Parent, 'id'>);
      toast.success('Parent added');
      setShowAddDialog(false);
      resetForm();
      loadParents(true);
    } catch (error) {
      toast.error('Failed to add parent');
    }
  };

  const handleUpdate = async () => {
    if (!selectedParent) return;
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      await updateParent(selectedParent.id, {
        ...formData,
        fullName,
        updatedAt: new Date(),
      });
      toast.success('Parent updated');
      setShowEditDialog(false);
      loadParents(true);
    } catch (error) {
      toast.error('Failed to update parent');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteParent(id);
      toast.success('Parent deleted');
      loadParents(true);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleLinkStudents = async () => {
    if (!selectedParent) return;
    try {
      await updateParent(selectedParent.id, {
        childrenIds: selectedStudents,
        childrenNames: students.filter((s) => selectedStudents.includes(s.id)).map((s) => s.fullName),
        updatedAt: new Date(),
      });
      toast.success('Students linked');
      setShowLinkDialog(false);
      loadParents(true);
    } catch (error) {
      toast.error('Failed to link students');
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '', lastName: '', fullName: '', phone: '', email: '',
      whatsappNumber: '', emergencyContact: '', emergencyPhone: '', address: '', childrenIds: [], childrenNames: [],
    });
    setSelectedStudents([]);
    setSelectedParent(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
            <UserPlus className="w-7 h-7 text-[#0B7A3B]" />
            Parent Management
          </h1>
          <p className="text-[#4B5563] mt-1">Manage parents and guardians</p>
        </div>
        <Button onClick={() => { resetForm(); setShowAddDialog(true); }} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
          <Plus className="w-4 h-4 mr-2" /> Add Parent
        </Button>
      </div>

      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
            <Input placeholder="Search parents..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 border-[#0B7A3B]/20" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {parents.map((parent) => (
          <Card key={parent.id} className="bg-white/80 backdrop-blur border-[#0B7A3B]/10 hover:shadow-lg transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-lg">
                    {parent.firstName?.charAt(0)}{parent.lastName?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#111827]">{parent.fullName}</h3>
                    <p className="text-xs text-[#9CA3AF]">{parent.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedParent(parent); setShowViewDialog(true); }} className="h-8 w-8 p-0 text-[#3B82F6]"><Eye className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedParent(parent); setFormData({ ...parent }); setShowEditDialog(true); }} className="h-8 w-8 p-0 text-[#F59E0B]"><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(parent.id)} className="h-8 w-8 p-0 text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-[#4B5563]">Phone:</span> <span>{parent.phone}</span></div>
                <div className="flex justify-between"><span className="text-[#4B5563]">WhatsApp:</span> <span>{parent.whatsappNumber}</span></div>
                <div className="flex justify-between"><span className="text-[#4B5563]">Emergency:</span> <span>{parent.emergencyContact} ({parent.emergencyPhone})</span></div>
                <div className="flex justify-between items-center">
                  <span className="text-[#4B5563]">Children:</span>
                  <div className="flex items-center gap-1">
                    <Badge variant="secondary" className="bg-[#D1FAE5] text-[#0B7A3B]">{parent.childrenIds?.length || 0}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedParent(parent); setSelectedStudents(parent.childrenIds || []); setShowLinkDialog(true); }} className="h-6 w-6 p-0 text-[#0B7A3B]"><Link2 className="w-3 h-3" /></Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {parents.length === 0 && !loading && (
        <div className="text-center py-12"><UserPlus className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" /><p className="text-[#4B5563]">No parents found</p></div>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Parent</DialogTitle></DialogHeader>
          <ParentForm formData={formData} setFormData={setFormData} students={students} selectedStudents={selectedStudents} setSelectedStudents={setSelectedStudents} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAdd} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Parent</DialogTitle></DialogHeader>
          <ParentForm formData={formData} setFormData={setFormData} students={students} selectedStudents={selectedStudents} setSelectedStudents={setSelectedStudents} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdate} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Update</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Parent Details</DialogTitle></DialogHeader>
          {selectedParent && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-xl">
                  {selectedParent.firstName?.charAt(0)}{selectedParent.lastName?.charAt(0)}
                </div>
                <div><h3 className="text-lg font-semibold">{selectedParent.fullName}</h3></div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-[#4B5563]">Phone:</span> <span>{selectedParent.phone}</span></div>
                <div><span className="text-[#4B5563]">WhatsApp:</span> <span>{selectedParent.whatsappNumber}</span></div>
                <div><span className="text-[#4B5563]">Email:</span> <span>{selectedParent.email}</span></div>
                <div><span className="text-[#4B5563]">Emergency:</span> <span>{selectedParent.emergencyContact}</span></div>
                <div><span className="text-[#4B5563]">Emergency Phone:</span> <span>{selectedParent.emergencyPhone}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Address:</span> <span>{selectedParent.address}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Children:</span> <span>{selectedParent.childrenNames?.join(', ') || 'None'}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Link Students</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {students.map((student) => (
              <label key={student.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-[#F8FAF9] cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  checked={selectedStudents.includes(student.id)}
                  onChange={(e) => {
                    if (e.target.checked) setSelectedStudents([...selectedStudents, student.id]);
                    else setSelectedStudents(selectedStudents.filter((id) => id !== student.id));
                  }}
                  className="rounded border-[#0B7A3B]/20 text-[#0B7A3B]"
                />
                <div className="w-8 h-8 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-xs">
                  {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111827]">{student.fullName}</p>
                  <p className="text-xs text-[#9CA3AF]">{student.className}</p>
                </div>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowLinkDialog(false)}>Cancel</Button>
            <Button onClick={handleLinkStudents} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Link Selected</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ParentForm({ formData, setFormData, students, selectedStudents, setSelectedStudents }: {
  formData: Partial<Parent>;
  setFormData: (d: Partial<Parent>) => void;
  students: Student[];
  selectedStudents: string[];
  setSelectedStudents: (ids: string[]) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2"><Label>First Name</Label><Input value={formData.firstName || ''} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} /></div>
        <div className="space-y-2"><Label>Last Name</Label><Input value={formData.lastName || ''} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} /></div>
        <div className="space-y-2"><Label>Phone</Label><Input value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
        <div className="space-y-2"><Label>WhatsApp</Label><Input value={formData.whatsappNumber || ''} onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })} /></div>
        <div className="space-y-2"><Label>Email</Label><Input type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
        <div className="space-y-2"><Label>Emergency Contact</Label><Input value={formData.emergencyContact || ''} onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })} /></div>
        <div className="space-y-2"><Label>Emergency Phone</Label><Input value={formData.emergencyPhone || ''} onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })} /></div>
      </div>
      <div className="space-y-2"><Label>Address</Label><Input value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} /></div>
      <div className="space-y-2">
        <Label>Link Children</Label>
        <div className="max-h-40 overflow-y-auto border rounded-lg p-2 space-y-1">
          {students.map((s) => (
            <label key={s.id} className="flex items-center gap-2 p-1 hover:bg-[#F8FAF9] rounded cursor-pointer">
              <input
                type="checkbox"
                checked={selectedStudents.includes(s.id)}
                onChange={(e) => {
                  if (e.target.checked) setSelectedStudents([...selectedStudents, s.id]);
                  else setSelectedStudents(selectedStudents.filter((id) => id !== s.id));
                }}
                className="rounded border-[#0B7A3B]/20 text-[#0B7A3B]"
              />
              <span className="text-sm text-[#111827]">{s.fullName} ({s.className})</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
