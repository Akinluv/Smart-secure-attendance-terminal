import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getDashboardStats } from '@/services/dashboardService';
import { getRecentActivity } from '@/services/activityService';
import { getWeeklyTrend } from '@/services/attendanceService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import {
  GraduationCap, Users, UserPlus, CalendarCheck,
  TrendingUp, Activity, ChevronRight, Shield, Wifi, WifiOff, CreditCard
} from 'lucide-react';
import type { ActivityLog } from '@/types';

const PIE_COLORS = ['#0B7A3B', '#B8E620', '#4B5563'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0, totalTeachers: 0, totalParents: 0,
    attendanceToday: 0, presentToday: 0, absentToday: 0, lateToday: 0,
    devicesOnline: 0, devicesOffline: 0, waitingRfid: 0,
  });
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [weeklyTrend, setWeeklyTrend] = useState<{ date: string; present: number; absent: number; late: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [dashStats, recentActivity, trend] = await Promise.all([
        getDashboardStats(),
        getRecentActivity(10),
        getWeeklyTrend(),
      ]);
      setStats(dashStats);
      setActivity(recentActivity);
      setWeeklyTrend(trend);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const pieData = [
    { name: 'Present', value: stats.presentToday },
    { name: 'Absent', value: stats.absentToday },
    { name: 'Late', value: stats.lateToday },
  ];

  const statCards = [
    { title: 'Total Students', value: stats.totalStudents, icon: GraduationCap, color: 'bg-[#0B7A3B]', path: '/students' },
    { title: 'Total Staff', value: stats.totalTeachers, icon: Users, color: 'bg-[#B8E620]', iconColor: 'text-[#111827]', path: '/staff' },
    { title: 'Total Parents', value: stats.totalParents, icon: UserPlus, color: 'bg-[#3B82F6]', path: '/parents' },
    { title: 'Attendance Today', value: stats.attendanceToday, icon: CalendarCheck, color: 'bg-[#10B981]', path: '/live-attendance' },
  ];

  const quickActions = [
    { label: 'Add Student', icon: GraduationCap, path: '/students', color: 'bg-[#0B7A3B]' },
    { label: 'Live Attendance', icon: CalendarCheck, path: '/live-attendance', color: 'bg-[#10B981]' },
    { label: 'RFID Queue', icon: CreditCard, path: '/rfid-registration', color: 'bg-[#B8E620]', textColor: 'text-[#111827]' },
    { label: 'View Reports', icon: TrendingUp, path: '/reports', color: 'bg-[#3B82F6]' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B7A3B]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">
            Welcome Back, {userData?.displayName || 'Admin'}!
          </h1>
          <p className="text-[#4B5563] mt-1">
            Here's what's happening at De-Best Gloryland School today.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#4B5563] bg-white/80 backdrop-blur rounded-lg px-3 py-2 shadow-sm">
          <Shield className="w-4 h-4 text-[#0B7A3B]" />
          <span className="capitalize">{userData?.role?.replace('_', ' ')}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => navigate(action.path)}
            className="flex items-center gap-3 p-4 bg-white/80 backdrop-blur rounded-xl shadow-sm hover:shadow-md transition-all duration-200 group border border-[#0B7A3B]/5 hover:border-[#0B7A3B]/20"
          >
            <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
              <action.icon className={`w-5 h-5 ${action.textColor || 'text-white'}`} />
            </div>
            <span className="text-sm font-medium text-[#111827] group-hover:text-[#0B7A3B] transition-colors">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card
            key={card.title}
            className="bg-white/80 backdrop-blur border-[#0B7A3B]/10 hover:shadow-lg hover:shadow-[#0B7A3B]/10 transition-all duration-300 cursor-pointer group"
            onClick={() => navigate(card.path)}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm text-[#4B5563]">{card.title}</p>
                  <p className="text-3xl font-bold text-[#111827] group-hover:text-[#0B7A3B] transition-colors">
                    {card.value.toLocaleString()}
                  </p>
                </div>
                <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-md`}>
                  <card.icon className={`w-6 h-6 ${card.iconColor || 'text-white'}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Trend */}
        <Card className="lg:col-span-2 bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-[#111827] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#0B7A3B]" />
                Weekly Attendance Trend
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/reports')} className="text-[#0B7A3B]">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={weeklyTrend}>
                <defs>
                  <linearGradient id="presentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B7A3B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0B7A3B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="absentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}
                />
                <Area type="monotone" dataKey="present" stroke="#0B7A3B" strokeWidth={2} fill="url(#presentGrad)" name="Present" />
                <Area type="monotone" dataKey="absent" stroke="#EF4444" strokeWidth={2} fill="url(#absentGrad)" name="Absent" />
                <Area type="monotone" dataKey="late" stroke="#B8E620" strokeWidth={2} fill="transparent" name="Late" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Today's Breakdown */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-[#111827]">Today's Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }} />
                    <span className="text-sm text-[#4B5563]">{entry.name}</span>
                  </div>
                  <span className="text-sm font-semibold text-[#111827]">{entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Status */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-[#111827] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#0B7A3B]" />
              Device Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-[#D1FAE5]/30 rounded-lg">
              <div className="flex items-center gap-3">
                <Wifi className="w-5 h-5 text-[#10B981]" />
                <span className="text-sm text-[#111827]">Online</span>
              </div>
              <span className="text-lg font-bold text-[#10B981]">{stats.devicesOnline}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FEE2E2]/30 rounded-lg">
              <div className="flex items-center gap-3">
                <WifiOff className="w-5 h-5 text-[#EF4444]" />
                <span className="text-sm text-[#111827]">Offline</span>
              </div>
              <span className="text-lg font-bold text-[#EF4444]">{stats.devicesOffline}</span>
            </div>
            <Button
              variant="outline"
              className="w-full border-[#0B7A3B]/20 text-[#0B7A3B] hover:bg-[#D1FAE5]/50"
              onClick={() => navigate('/devices')}
            >
              Manage Devices
            </Button>
          </CardContent>
        </Card>

        {/* RFID Queue */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-[#111827] flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0B7A3B]" />
              RFID Queue
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center py-4">
            <p className="text-5xl font-bold text-[#B8E620]">{stats.waitingRfid}</p>
            <p className="text-sm text-[#4B5563] mt-2">Students waiting for RFID</p>
            <Button
              className="mt-4 bg-[#0B7A3B] hover:bg-[#065F2A] text-white"
              onClick={() => navigate('/rfid-registration')}
            >
              Process Queue
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-[#111827] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#0B7A3B]" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {activity.length === 0 ? (
                <p className="text-sm text-[#9CA3AF] text-center py-4">No recent activity</p>
              ) : (
                activity.slice(0, 8).map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-2 hover:bg-[#F8FAF9] rounded-lg transition-colors">
                    <div className="w-2 h-2 rounded-full bg-[#B8E620] mt-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#111827] truncate">{log.action}</p>
                      <p className="text-xs text-[#9CA3AF]">{log.userName} - {log.createdAt ? new Date(log.createdAt).toLocaleDateString() : 'Just now'}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
