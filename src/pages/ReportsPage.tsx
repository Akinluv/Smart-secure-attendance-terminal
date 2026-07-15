import { useState, useEffect } from 'react';
import { getAttendanceByDateRange } from '@/services/attendanceService';
import { getClasses } from '@/services/classService';
import { getAllStudents } from '@/services/studentService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import type { AttendanceRecord, AcademicClass, Student } from '@/types';
import { FileBarChart, Download, FileSpreadsheet, Calendar, GraduationCap } from 'lucide-react';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subDays } from 'date-fns';

type ReportType = 'daily' | 'weekly' | 'monthly' | 'yearly';

const PIE_COLORS = ['#0B7A3B', '#EF4444', '#F59E0B', '#3B82F6'];

export default function ReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('daily');
  const [classFilter, setClassFilter] = useState('');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [, setStudents] = useState<Student[]>([]);
  const [, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({ start: new Date(), end: new Date() });

  useEffect(() => {
    loadClasses();
    loadStudents();
    generateReport();
  }, [reportType, classFilter]);

  const loadClasses = async () => {
    const data = await getClasses();
    setClasses(data);
  };

  const loadStudents = async () => {
    const data = await getAllStudents();
    setStudents(data);
  };

  const getDateRange = () => {
    const now = new Date();
    switch (reportType) {
      case 'daily': return { start: subDays(now, 1), end: now };
      case 'weekly': return { start: startOfWeek(now), end: endOfWeek(now) };
      case 'monthly': return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'yearly': return { start: startOfYear(now), end: endOfYear(now) };
      default: return { start: subDays(now, 1), end: now };
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const range = getDateRange();
      setDateRange(range);
      const data = await getAttendanceByDateRange(range.start, range.end, classFilter || undefined);
      setRecords(data);
    } catch (error) {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const late = records.filter((r) => r.status === 'late').length;
  const total = records.length;
  const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0;

  const classData = classes.map((cls) => {
    const classRecords = records.filter((r) => r.classId === cls.id);
    const cp = classRecords.filter((r) => r.status === 'present').length;
    const ca = classRecords.filter((r) => r.status === 'absent').length;
    const cl = classRecords.filter((r) => r.status === 'late').length;
    return {
      name: cls.name,
      present: cp,
      absent: ca,
      late: cl,
      total: classRecords.length,
      percentage: classRecords.length > 0 ? Math.round((cp / classRecords.length) * 100) : 0,
    };
  }).filter((c) => c.total > 0);

  const pieData = [
    { name: 'Present', value: present },
    { name: 'Absent', value: absent },
    { name: 'Late', value: late },
  ];

  const handleExportCsv = () => {
    const csv = Papa.unparse(records.map((r) => ({
      Date: r.date ? format(new Date(r.date), 'yyyy-MM-dd') : '',
      Student: r.studentName,
      Class: r.className,
      Status: r.status,
      'Check In': r.checkIn ? format(new Date(r.checkIn), 'HH:mm') : '',
      'Check Out': r.checkOut ? format(new Date(r.checkOut), 'HH:mm') : '',
      Device: r.deviceId || '',
    })));
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${reportType}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('CSV exported');
  };

  const handleExportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('De-Best Gloryland School', 14, 20);
    doc.setFontSize(14);
    doc.text(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Attendance Report`, 14, 30);
    doc.setFontSize(10);
    doc.text(`Period: ${format(dateRange.start, 'MMM dd, yyyy')} - ${format(dateRange.end, 'MMM dd, yyyy')}`, 14, 38);
    doc.text(`Total Records: ${total} | Present: ${present} | Absent: ${absent} | Late: ${late} | Rate: ${attendanceRate}%`, 14, 44);

    const tableData = records.slice(0, 100).map((r) => [
      r.date ? format(new Date(r.date), 'yyyy-MM-dd') : '',
      r.studentName,
      r.className,
      r.status,
      r.checkIn ? format(new Date(r.checkIn), 'HH:mm') : '',
      r.checkOut ? format(new Date(r.checkOut), 'HH:mm') : '',
    ]);

    (doc as jsPDF & { autoTable: (options: Record<string, unknown>) => void }).autoTable({
      head: [['Date', 'Student', 'Class', 'Status', 'Check In', 'Check Out']],
      body: tableData,
      startY: 50,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [11, 122, 59] },
    });

    doc.save(`attendance_report_${reportType}_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    toast.success('PDF exported');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
            <FileBarChart className="w-7 h-7 text-[#0B7A3B]" />
            Attendance Reports
          </h1>
          <p className="text-[#4B5563] mt-1">Generate and export attendance reports</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExportCsv} className="border-[#0B7A3B]/20 text-[#0B7A3B]">
            <FileSpreadsheet className="w-4 h-4 mr-2" /> CSV
          </Button>
          <Button variant="outline" onClick={handleExportPdf} className="border-[#0B7A3B]/20 text-[#0B7A3B]">
            <Download className="w-4 h-4 mr-2" /> PDF
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Select value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Classes</SelectItem>
                {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button onClick={generateReport} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
              <Calendar className="w-4 h-4 mr-2" /> Generate Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-[#0B7A3B]">{total}</p>
            <p className="text-sm text-[#4B5563]">Total Records</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-[#10B981]">{attendanceRate}%</p>
            <p className="text-sm text-[#4B5563]">Attendance Rate</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-[#EF4444]">{absent}</p>
            <p className="text-sm text-[#4B5563]">Absences</p>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-[#F59E0B]">{late}</p>
            <p className="text-sm text-[#4B5563]">Late Arrivals</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label>
                  {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader><CardTitle>Class Comparison</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={classData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip />
                <Bar dataKey="present" fill="#0B7A3B" name="Present" />
                <Bar dataKey="absent" fill="#EF4444" name="Absent" />
                <Bar dataKey="late" fill="#F59E0B" name="Late" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Records Table */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#0B7A3B]" />
            Detailed Records ({records.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-96">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#0B7A3B]/10 bg-[#F8FAF9]">
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Date</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Student</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Class</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Status</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Check In</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563]">Check Out</th>
                </tr>
              </thead>
              <tbody>
                {records.slice(0, 100).map((record) => (
                  <tr key={record.id} className="border-b border-[#0B7A3B]/5 hover:bg-[#F8FAF9]">
                    <td className="p-3 text-sm">{record.date ? format(new Date(record.date), 'MMM dd') : ''}</td>
                    <td className="p-3 text-sm font-medium text-[#111827]">{record.studentName}</td>
                    <td className="p-3 text-sm text-[#4B5563]">{record.className}</td>
                    <td className="p-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                        record.status === 'present' ? 'bg-[#D1FAE5] text-[#065F2A]' :
                        record.status === 'absent' ? 'bg-[#FEE2E2] text-[#991B1B]' :
                        record.status === 'late' ? 'bg-[#FEF3C7] text-[#92400E]' :
                        'bg-[#DBEAFE] text-[#1E40AF]'
                      }`}>{record.status}</span>
                    </td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">{record.checkIn ? format(new Date(record.checkIn), 'HH:mm') : '-'}</td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">{record.checkOut ? format(new Date(record.checkOut), 'HH:mm') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
