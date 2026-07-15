import { useState, useEffect, useCallback } from 'react';
import { getStudents, addStudent, updateStudent, deleteStudent, assignRfid, getAllStudents } from '@/services/studentService';
import { getClasses } from '@/services/classService';
import { getParents } from '@/services/parentService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import Papa from 'papaparse';
import type { Student, AcademicClass, Parent, QueryDocumentSnapshot } from '@/types';
import {
  Search, Plus, Upload, Download, Pencil, Trash2, CreditCard,
  Eye, GraduationCap, FileSpreadsheet
} from 'lucide-react';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [parents, setParents] = useState<Parent[]>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pageSize, setPageSize] = useState(25);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCsvDialog, setShowCsvDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Partial<Student>>({
    firstName: '', lastName: '', fullName: '', gender: 'male',
    admissionNumber: '', classId: '', parentId: '', phone: '',
    email: '', address: '', medicalNotes: '', allergies: '', status: 'waiting_rfid',
  });
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<Record<string, string>[]>([]);

  const loadStudents = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const { students: data, lastDoc: last } = await getStudents({
        search: search || undefined,
        classId: classFilter || undefined,
        gender: genderFilter || undefined,
        status: statusFilter || undefined,
        pageSize,
        lastDoc: reset ? null : lastDoc,
      });
      setStudents(reset ? data : [...students, ...data]);
      setLastDoc(last);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [search, classFilter, genderFilter, statusFilter, pageSize, lastDoc, students]);

  useEffect(() => {
    loadClasses();
    loadParents();
    loadStudents(true);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => loadStudents(true), 300);
    return () => clearTimeout(timeout);
  }, [search, classFilter, genderFilter, statusFilter, pageSize]);

  const loadClasses = async () => {
    const data = await getClasses();
    setClasses(data);
  };

  const loadParents = async () => {
    const { parents: data } = await getParents();
    setParents(data);
  };

  const handleAdd = async () => {
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      const className = classes.find((c) => c.id === formData.classId)?.name || '';
      const parentName = parents.find((p) => p.id === formData.parentId)?.fullName || '';
      await addStudent({
        ...formData,
        fullName,
        className,
        parentName,
        rfidUid: '',
        passportPhoto: '',
        dateOfBirth: formData.dateOfBirth || new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as Omit<Student, 'id'>);
      toast.success('Student added successfully');
      setShowAddDialog(false);
      resetForm();
      loadStudents(true);
    } catch (error) {
      toast.error('Failed to add student');
    }
  };

  const handleUpdate = async () => {
    if (!selectedStudent) return;
    try {
      const fullName = `${formData.firstName} ${formData.lastName}`;
      const className = classes.find((c) => c.id === formData.classId)?.name || '';
      await updateStudent(selectedStudent.id, {
        ...formData,
        fullName,
        className,
        updatedAt: new Date(),
      });
      toast.success('Student updated successfully');
      setShowEditDialog(false);
      loadStudents(true);
    } catch (error) {
      toast.error('Failed to update student');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    try {
      await deleteStudent(id);
      toast.success('Student deleted successfully');
      loadStudents(true);
    } catch (error) {
      toast.error('Failed to delete student');
    }
  };

  const handleAssignRfid = async (studentId: string) => {
    const rfid = prompt('Enter RFID UID:');
    if (!rfid) return;
    try {
      await assignRfid(studentId, rfid);
      toast.success('RFID assigned successfully');
      loadStudents(true);
    } catch (error) {
      toast.error('Failed to assign RFID');
    }
  };

  const handleExportCsv = async () => {
    try {
      const allStudents = await getAllStudents();
      const csv = Papa.unparse(allStudents.map((s) => ({
        'Admission Number': s.admissionNumber,
        'First Name': s.firstName,
        'Last Name': s.lastName,
        'Full Name': s.fullName,
        'Gender': s.gender,
        'Class': s.className,
        'Parent': s.parentName,
        'Phone': s.phone,
        'Email': s.email,
        'RFID UID': s.rfidUid,
        'Status': s.status,
        'Address': s.address,
        'Allergies': s.allergies,
        'Medical Notes': s.medicalNotes,
      })));
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `students_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      toast.success('Students exported successfully');
    } catch (error) {
      toast.error('Failed to export students');
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    Papa.parse(file, {
      header: true,
      preview: 5,
      complete: (results) => {
        setCsvPreview(results.data as Record<string, string>[]);
        setShowCsvDialog(true);
      },
    });
  };

  const handleCsvImport = async () => {
    if (!csvFile) return;
    Papa.parse(csvFile, {
      header: true,
      complete: async (results) => {
        try {
          const rows = results.data as Record<string, string>[];
          for (const row of rows) {
            if (!row['First Name']) continue;
            const fullName = `${row['First Name']} ${row['Last Name']}`;
            await addStudent({
              admissionNumber: row['Admission Number'] || '',
              firstName: row['First Name'] || '',
              lastName: row['Last Name'] || '',
              fullName,
              gender: (row['Gender']?.toLowerCase() as 'male' | 'female') || 'male',
              classId: '',
              className: row['Class'] || '',
              parentId: '',
              parentName: row['Parent'] || '',
              phone: row['Phone'] || '',
              email: row['Email'] || '',
              address: row['Address'] || '',
              allergies: row['Allergies'] || '',
              medicalNotes: row['Medical Notes'] || '',
              rfidUid: '',
              passportPhoto: '',
              dateOfBirth: new Date(),
              status: 'waiting_rfid',
              createdAt: new Date(),
              updatedAt: new Date(),
            } as Omit<Student, 'id'>);
          }
          toast.success(`Imported ${rows.length} students`);
          setShowCsvDialog(false);
          loadStudents(true);
        } catch (error) {
          toast.error('Failed to import students');
        }
      },
    });
  };

  const resetForm = () => {
    setFormData({
      firstName: '', lastName: '', fullName: '', gender: 'male',
      admissionNumber: '', classId: '', parentId: '', phone: '',
      email: '', address: '', medicalNotes: '', allergies: '', status: 'waiting_rfid',
    });
    setSelectedStudent(null);
  };

  const openEdit = (student: Student) => {
    setSelectedStudent(student);
    setFormData({ ...student });
    setShowEditDialog(true);
  };

  const openView = (student: Student) => {
    setSelectedStudent(student);
    setShowViewDialog(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-[#D1FAE5] text-[#065F2A]';
      case 'inactive': return 'bg-[#FEE2E2] text-[#991B1B]';
      case 'waiting_rfid': return 'bg-[#FEF3C7] text-[#92400E]';
      case 'archived': return 'bg-[#E5E7EB] text-[#374151]';
      default: return 'bg-[#E5E7EB] text-[#374151]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-[#0B7A3B]" />
            Student Management
          </h1>
          <p className="text-[#4B5563] mt-1">Manage all students in De-Best Gloryland School</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv} className="border-[#0B7A3B]/20 text-[#0B7A3B]">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <Label className="cursor-pointer">
            <Input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
            <div className="flex items-center gap-2 px-4 py-2 border border-[#0B7A3B]/20 rounded-md text-sm text-[#0B7A3B] hover:bg-[#D1FAE5]/50 transition-colors">
              <Upload className="w-4 h-4" /> Import CSV
            </div>
          </Label>
          <Button onClick={() => { resetForm(); setShowAddDialog(true); }} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
            <Plus className="w-4 h-4 mr-2" /> Add Student
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <Input
                placeholder="Search by name, ID, RFID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 border-[#0B7A3B]/20"
              />
            </div>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Classes</SelectItem>
                {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Genders" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Genders</SelectItem>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="waiting_rfid">Waiting RFID</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="25 per page" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 per page</SelectItem>
                <SelectItem value="25">25 per page</SelectItem>
                <SelectItem value="50">50 per page</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#0B7A3B]/10 bg-[#F8FAF9]">
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Photo</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">ID</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Name</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Class</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Gender</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Status</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">RFID</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-[#0B7A3B]/5 hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-3">
                      <div className="w-10 h-10 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-sm">
                        {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                      </div>
                    </td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">{student.admissionNumber}</td>
                    <td className="p-3">
                      <div>
                        <p className="text-sm font-medium text-[#111827]">{student.fullName}</p>
                        <p className="text-xs text-[#9CA3AF]">{student.email}</p>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-[#4B5563]">{student.className}</td>
                    <td className="p-3 text-sm text-[#4B5563] capitalize">{student.gender}</td>
                    <td className="p-3">
                      <Badge className={`${getStatusColor(student.status)} capitalize border-0`}>
                        {student.status?.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">{student.rfidUid || '-'}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openView(student)} className="h-8 w-8 p-0 text-[#3B82F6]">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(student)} className="h-8 w-8 p-0 text-[#F59E0B]">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        {!student.rfidUid && (
                          <Button variant="ghost" size="sm" onClick={() => handleAssignRfid(student.id)} className="h-8 w-8 p-0 text-[#0B7A3B]">
                            <CreditCard className="w-4 h-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(student.id)} className="h-8 w-8 p-0 text-[#EF4444]">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {students.length === 0 && !loading && (
            <div className="text-center py-12">
              <GraduationCap className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" />
              <p className="text-[#4B5563]">No students found</p>
            </div>
          )}
          {loading && (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0B7A3B] mx-auto" />
            </div>
          )}
          {lastDoc && (
            <div className="p-4 border-t border-[#0B7A3B]/10 flex justify-center">
              <Button variant="outline" onClick={() => loadStudents()} className="border-[#0B7A3B]/20 text-[#0B7A3B]">
                Load More
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add New Student</DialogTitle></DialogHeader>
          <StudentForm formData={formData} setFormData={setFormData} classes={classes} parents={parents} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
            <Button onClick={handleAdd} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Add Student</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Student</DialogTitle></DialogHeader>
          <StudentForm formData={formData} setFormData={setFormData} classes={classes} parents={parents} />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>Cancel</Button>
            <Button onClick={handleUpdate} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Update Student</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Student Details</DialogTitle></DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-xl">
                  {selectedStudent.firstName?.charAt(0)}{selectedStudent.lastName?.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-[#111827]">{selectedStudent.fullName}</h3>
                  <Badge className={`${getStatusColor(selectedStudent.status)} capitalize border-0 mt-1`}>
                    {selectedStudent.status?.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-[#4B5563]">Admission #:</span> <span className="font-medium">{selectedStudent.admissionNumber}</span></div>
                <div><span className="text-[#4B5563]">RFID UID:</span> <span className="font-mono">{selectedStudent.rfidUid || 'Not assigned'}</span></div>
                <div><span className="text-[#4B5563]">Gender:</span> <span className="capitalize">{selectedStudent.gender}</span></div>
                <div><span className="text-[#4B5563]">Class:</span> <span>{selectedStudent.className}</span></div>
                <div><span className="text-[#4B5563]">Parent:</span> <span>{selectedStudent.parentName}</span></div>
                <div><span className="text-[#4B5563]">Phone:</span> <span>{selectedStudent.phone}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Email:</span> <span>{selectedStudent.email}</span></div>
                <div className="col-span-2"><span className="text-[#4B5563]">Address:</span> <span>{selectedStudent.address}</span></div>
                {selectedStudent.allergies && <div className="col-span-2"><span className="text-[#4B5563]">Allergies:</span> <span className="text-[#EF4444]">{selectedStudent.allergies}</span></div>}
                {selectedStudent.medicalNotes && <div className="col-span-2"><span className="text-[#4B5563]">Medical Notes:</span> <span>{selectedStudent.medicalNotes}</span></div>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={showCsvDialog} onOpenChange={setShowCsvDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Import Students from CSV</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-[#4B5563]">Preview of {csvPreview.length} rows from the CSV file:</p>
            <div className="overflow-x-auto max-h-64 border rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAF9]">
                  <tr>{csvPreview.length > 0 && Object.keys(csvPreview[0]).map((k) => <th key={k} className="p-2 text-left text-xs font-semibold text-[#4B5563]">{k}</th>)}</tr>
                </thead>
                <tbody>
                  {csvPreview.map((row, i) => (
                    <tr key={i} className="border-t">{Object.values(row).map((v, j) => <td key={j} className="p-2 text-[#4B5563]">{String(v)}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCsvDialog(false)}>Cancel</Button>
              <Button onClick={handleCsvImport} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
                <FileSpreadsheet className="w-4 h-4 mr-2" /> Import {csvPreview.length}+ Students
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StudentForm({ formData, setFormData, classes, parents }: {
  formData: Partial<Student>;
  setFormData: (d: Partial<Student>) => void;
  classes: AcademicClass[];
  parents: Parent[];
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2"><Label>First Name</Label><Input value={formData.firstName || ''} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} /></div>
      <div className="space-y-2"><Label>Last Name</Label><Input value={formData.lastName || ''} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} /></div>
      <div className="space-y-2"><Label>Admission Number</Label><Input value={formData.admissionNumber || ''} onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value })} /></div>
      <div className="space-y-2"><Label>Gender</Label>
        <Select value={formData.gender || 'male'} onValueChange={(v) => setFormData({ ...formData, gender: v as 'male' | 'female' })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem></SelectContent>
        </Select>
      </div>
      <div className="space-y-2"><Label>Class</Label>
        <Select value={formData.classId || ''} onValueChange={(v) => setFormData({ ...formData, classId: v })}>
          <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
          <SelectContent>{classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2"><Label>Parent</Label>
        <Select value={formData.parentId || ''} onValueChange={(v) => setFormData({ ...formData, parentId: v })}>
          <SelectTrigger><SelectValue placeholder="Select parent" /></SelectTrigger>
          <SelectContent>{parents.map((p) => <SelectItem key={p.id} value={p.id}>{p.fullName}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2"><Label>Phone</Label><Input value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} /></div>
      <div className="space-y-2"><Label>Email</Label><Input type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
      <div className="space-y-2"><Label>Allergies</Label><Input value={formData.allergies || ''} onChange={(e) => setFormData({ ...formData, allergies: e.target.value })} /></div>
      <div className="space-y-2"><Label>Medical Notes</Label><Input value={formData.medicalNotes || ''} onChange={(e) => setFormData({ ...formData, medicalNotes: e.target.value })} /></div>
      <div className="col-span-2 space-y-2"><Label>Address</Label><Input value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} /></div>
    </div>
  );
}
