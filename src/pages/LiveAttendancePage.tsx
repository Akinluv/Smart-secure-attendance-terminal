import { useState, useEffect } from 'react';
import { subscribeToTodayAttendance, getWeeklyTrend } from '@/services/attendanceService';
import { getClasses } from '@/services/classService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import type { AttendanceRecord, AcademicClass } from '@/types';
import { CalendarCheck, Users, Clock, AlertTriangle, CheckCircle, XCircle, Search } from 'lucide-react';

export default function LiveAttendancePage() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [hourlyData, setHourlyData] = useState<{ hour: string; count: number }[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToTodayAttendance((records) => {
      setAttendance(records);
      computeHourlyData(records);
    });
    loadClasses();
    loadWeeklyTrend();
    return unsubscribe;
  }, []);

  const loadClasses = async () => {
    const data = await getClasses();
    setClasses(data);
  };

  const loadWeeklyTrend = async () => {
    await getWeeklyTrend();
  };

  const computeHourlyData = (records: AttendanceRecord[]) => {
    const hours: Record<string, number> = {};
    for (let i = 6; i <= 18; i++) {
      hours[`${i.toString().padStart(2, '0')}:00`] = 0;
    }
    records.forEach((r) => {
      if (r.checkIn) {
        const hour = new Date(r.checkIn).getHours();
        const key = `${hour.toString().padStart(2, '0')}:00`;
        if (hours[key] !== undefined) hours[key]++;
      }
    });
    setHourlyData(Object.entries(hours).map(([hour, count]) => ({ hour, count })));
  };

  const present = attendance.filter((r) => r.status === 'present').length;
  const absent = attendance.filter((r) => r.status === 'absent').length;
  const late = attendance.filter((r) => r.status === 'late').length;


  const filteredAttendance = attendance.filter((record) => {
    if (search && !record.studentName?.toLowerCase().includes(search.toLowerCase())) return false;
    if (classFilter && record.classId !== classFilter) return false;
    if (statusFilter && record.status !== statusFilter) return false;
    return true;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="w-4 h-4 text-[#10B981]" />;
      case 'absent': return <XCircle className="w-4 h-4 text-[#EF4444]" />;
      case 'late': return <Clock className="w-4 h-4 text-[#F59E0B]" />;
      case 'early_exit': return <AlertTriangle className="w-4 h-4 text-[#3B82F6]" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-[#D1FAE5] text-[#065F2A]';
      case 'absent': return 'bg-[#FEE2E2] text-[#991B1B]';
      case 'late': return 'bg-[#FEF3C7] text-[#92400E]';
      case 'early_exit': return 'bg-[#DBEAFE] text-[#1E40AF]';
      default: return 'bg-[#E5E7EB] text-[#374151]';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
          <CalendarCheck className="w-7 h-7 text-[#0B7A3B]" />
          Live Attendance
        </h1>
        <p className="text-[#4B5563] mt-1">Real-time attendance monitoring for today</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#D1FAE5] rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-[#065F2A]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{present}</p>
              <p className="text-sm text-[#4B5563]">Present</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FEE2E2] rounded-xl flex items-center justify-center">
              <XCircle className="w-6 h-6 text-[#991B1B]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{absent}</p>
              <p className="text-sm text-[#4B5563]">Absent</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FEF3C7] rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-[#92400E]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{late}</p>
              <p className="text-sm text-[#4B5563]">Late</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#DBEAFE] rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-[#1E40AF]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{attendance.length}</p>
              <p className="text-sm text-[#4B5563]">Total</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hourly Chart */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader><CardTitle className="text-lg">Hourly Check-ins</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="hour" stroke="#9CA3AF" fontSize={12} />
              <YAxis stroke="#9CA3AF" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB' }} />
              <Bar dataKey="count" fill="#0B7A3B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <Input placeholder="Search student..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 border-[#0B7A3B]/20" />
            </div>
            <Select value={classFilter} onValueChange={setClassFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Classes</SelectItem>
                {classes.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="border-[#0B7A3B]/20"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="early_exit">Early Exit</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader><CardTitle>Attendance Records</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#0B7A3B]/10 bg-[#F8FAF9]">
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Student</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Class</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Check In</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Check Out</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Status</th>
                  <th className="text-left p-3 text-xs font-semibold text-[#4B5563] uppercase">Device</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => (
                  <tr key={record.id} className="border-b border-[#0B7A3B]/5 hover:bg-[#F8FAF9] transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(record.status)}
                        <span className="text-sm font-medium text-[#111827]">{record.studentName}</span>
                      </div>
                    </td>
                    <td className="p-3 text-sm text-[#4B5563]">{record.className}</td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">
                      {record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="p-3 text-sm font-mono text-[#4B5563]">
                      {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                    </td>
                    <td className="p-3">
                      <Badge className={`${getStatusColor(record.status)} capitalize border-0`}>{record.status?.replace('_', ' ')}</Badge>
                    </td>
                    <td className="p-3 text-sm font-mono text-[#9CA3AF]">{record.deviceId || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredAttendance.length === 0 && (
            <div className="text-center py-12">
              <CalendarCheck className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" />
              <p className="text-[#4B5563]">No attendance records yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
