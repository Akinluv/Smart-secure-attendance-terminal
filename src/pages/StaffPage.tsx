import { useState, useEffect, useCallback } from 'react';
import { getStaff, addStaff, updateStaff, deleteStaff, getAllStaff } from '@/services/staffService';
import { getDepartments } from '@/services/departmentService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import Papa from 'papaparse';
import type { Staff, Department, QueryDocumentSnapshot } from '@/types';
import { Search, Plus, Download, Pencil, Trash2, Eye, UserCog } from 'lucide-react';

export default function StaffPage() {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pageSize, setPageSize] = useState(25);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [formData, setFormData] = useState<Partial<Staff>>({
    firstName: '', lastName: '', fullName: '', gender: 'male',
    staffId: '', departmentId: '', position: '', salaryNumber: '',
    phone: '', email: '', address: '', status: 'active', rfidUid: '',
  });

  const loadStaff = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const { staff: data, lastDoc: last } = await getStaff({
        search: search || undefined,
        departmentId: deptFilter || undefined,
        status: statusFilter || undefined,
        pageSize,
        lastDoc: reset ? null : lastDoc,
      });
      setStaffList(reset ? data : [...staffList, ...data]);
      setLastDoc(last);
    } catch (error) {
      toast.error('Failed to load staff');
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter, statusFilter, pageSize, lastDoc, staffList]);

  useEffect(() => {
    loadDepartments();
    loadStaff(true);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => loadStaff(true), 300);
    return () => clearTimeout(timeout);
  }, [search, deptFilter, statusFilter, pageSize]);

  const loadDepartments = async () => {
    const data = await getDepartments();
    setDepartments(data);
  };

  const handleAdd = async () => {
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      const deptName = departments.find((d) => d.id === formData.departmentId)?.name || '';
      await addStaff({
        ...formData,
        fullName,
        departmentName: deptName,
        passportPhoto: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Omit<Staff, 'id'>);
      toast.success('Staff member added successfully');
      setShowAddDialog(false);
      resetForm();
      loadStaff(true);
    } catch (error) {
      toast.error('Failed to add staff');
    }
  };

  const handleUpdate = async () => {
    if (!selectedStaff) return;
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      const deptName = departments.find((d) => d.id === formData.departmentId)?.name || '';
      await updateStaff(selectedStaff.id, {
        ...formData,
        fullName,
        departmentName: deptName,
        updatedAt: new Date(),
      });
      toast.success('Staff updated successfully');
      setShowEditDialog(false);
      loadStaff(true);
    } catch (error) {
      toast.error('Failed to update staff');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await deleteStaff(id);
      toast.success('Staff deleted');
      loadStaff(true);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleExport = async () => {
    try {
      const allStaff = await getAllStaff();
      const csv = Papa.unparse(allStaff.map((s) => ({
        'Staff ID': s.staffId,
        'First Name': s.firstName,
        'Last Name': s.lastName,
        'Full Name': s.fullName,
        'Gender': s.gender,
        'Department': s.departmentName,
        'Position': s.position,
        'Salary Number': s.salaryNumber,
        'Phone': s.phone,
        'Email': s.email,
        'RFID UID': s.rfidUid,
        'Status': s.status,
        'Address': s.address,
      })));
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `staff_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Staff exported');
    } catch (error) {
      toast.error('Export failed');
    }
  };

  const resetForm = () => {
    setFormData({
      firstName: '', lastName: '', fullName: '', gender: 'male',
      staffId: '', departmentId: '', position: '', salaryNumber: '',
      phone: '', email: '', address: '', status: 'active', rfidUid: '',
    });
    setSelectedStaff(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-[#D1FAE5] text-[#065F2A]';
      case 'inactive': return 'bg-[#FEE2E2] text-[#991B1B]';
      default: return 'bg-[#E5E7EB] text-[#374151]';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
            <UserCog className="w-7 h-7 text-[#0B7A3B]" />
            Staff Management
          </h1>
          <p className="text-[#4B5563] mt-1">Manage all staff members</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport} className="border-[#0B7A3B]/20 text-[#0B7A3B]">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button onClick={() => { resetForm(); setShowAddDialog(true); }} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
            <Plus className="w-4 h-4 mr-2" /> Add Staff
          </Button>
        </div>
      </div>

      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 border-[#0B7A3B]/20" />
            </div>
            <Select value={deptFilter} onValueChange={setDeptFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Departments" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                {departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="25 per page" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#0B7A3B]/10 bg-[#F8FAF9]">
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">ID</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Name</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Department</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Position</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Status</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((s) => (
                  <tr key={s.id} className="border-b border-[#0B7A3B]/5 hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-3 text-sm font-mono text-[#4B5563]">{s.staffId}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-xs">
                          {s.firstName?.charAt(0)}{s.lastName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#111827]">{s.fullName}</p>
                          <p className="text-xs text-[#9CA3AF]">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-[#4B5563]">{s.departmentName}</td>
                    <td className="p-3 text-sm text-[#4B5563]">{s.position}</td>
                    <td className="p-3">
                      <Badge className={`${getStatusColor(s.status)} capitalize border-0`}>{s.status}</Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedStaff(s); setShowViewDialog(true); }} className="h-8 w-8 p-0 text-[#3B82F6]"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => { setSelectedStaff(s); setFormData({ ...s }); setShowEditDialog(true); }} className="h-8 w-8 p-0 text-[#F59E0B]"><Pencil className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)} className="h-8 w-8 p-0 text-[#EF4444]"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {staffList.length === 0 && !loading && (
            <div className="text-center py-12"><UserCog className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" /><p className="text-[#4B5563]">No staff found</p></div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add Staff</DialogTitle></DialogHeader>
          <StaffForm formData={formData} setFormData={setFormData} departments={departments} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAdd} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Staff</DialogTitle></DialogHeader>
          <StaffForm formData={formData} setFormData={setFormData} departments={departments} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdate} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Update</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Staff Details</DialogTitle></DialogHeader>
          {selectedStaff && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-xl">
                  {selectedStaff.firstName?.charAt(0)}{selectedStaff.lastName?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{selectedStaff.fullName}</h3>
                  <Badge className={`${getStatusColor(selectedStaff.status)} capitalize border-0 mt-1`}>{selectedStaff.status}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-[#4B5563]">Staff ID:</span> <span className="font-medium">{selectedStaff.staffId}</span></div>
                <div><span className="text-[#4B5563]">RFID:</span> <span className="font-mono">{selectedStaff.rfidUid || 'Not assigned'}</span></div>
                <div><span className="text-[#4B5563]">Department:</span> <span>{selectedStaff.departmentName}</span></div>
                <div><span className="text-[#4B5563]">Position:</span> <span>{selectedStaff.position}</span></div>
                <div><span className="text-[#4B5563]">Salary #:</span> <span>{selectedStaff.salaryNumber}</span></div>
                <div><span className="text-[#4B5563]">Phone:</span> <span>{selectedStaff.phone}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Email:</span> <span>{selectedStaff.email}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Address:</span> <span>{selectedStaff.address}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StaffForm({ formData, setFormData, departments }: { formData: Partial<Staff>; setFormData: (d: Partial<Staff>) => void; departments: Department[] }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2"><Label>First Name</Label><Input value={formData.firstName || ''} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} /></div>
      <div className="space-y-2"><Label>Last Name</Label><Input value={formData.lastName || ''} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} /></div>
      <div className="space-y-2"><Label>Staff ID</Label><Input value={formData.staffId || ''} onChange={(e) => setFormData({ ...formData, staffId: e.target.value })} /></div>
      <div className="space-y-2"><Label>Gender</Label>
        <Select value={formData.gender || 'male'} onValueChange={(v) => setFormData({ ...formData, gender: v as 'male' | 'female' })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="space-y-2"><Label>Department</Label>
        <Select value={formData.departmentId || ''} onValueChange={(v) => setFormData({ ...formData, departmentId: v })}>
          <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
          <SelectContent>{departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2"><Label>Position</Label><Input value={formData.position || ''} onChange={(e) => setFormData({ ...formData, position: e.target.value })} /></div>
      <div className="space-y-2"><Label>Salary Number</Label><Input value={formData.salaryNumber || ''} onChange={(e) => setFormData({ ...formData, salaryNumber: e.target.value })} /></div>
      <div className="space-y-2"><Label>RFID UID</Label><Input value={formData.rfidUid || ''} onChange={(e) => setFormData({ ...formData, rfidUid: e.target.value })} /></div>
      <div className="space-y-2"><Label>Phone</Label><Input value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
      <div className="space-y-2"><Label>Email</Label><Input type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
      <div className="col-span-2 space-y-2"><Label>Address</Label><Input value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} /></div>
    </div>
  );
}
