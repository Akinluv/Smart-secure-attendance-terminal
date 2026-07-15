import type { QueryDocumentSnapshot as FirebaseQueryDocumentSnapshot, DocumentData } from 'firebase/firestore';

export type QueryDocumentSnapshot = FirebaseQueryDocumentSnapshot<DocumentData>;

export type UserRole = 'super_admin' | 'admin' | 'teacher' | 'reception' | 'viewer';

export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  photoURL?: string;
  department?: string;
  position?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Student {
  id: string;
  admissionNumber: string;
  rfidUid: string;
  passportPhoto: string;
  firstName: string;
  lastName: string;
  fullName: string;
  gender: 'male' | 'female';
  dateOfBirth: Date;
  classId: string;
  className: string;
  parentId: string;
  parentName: string;
  phone: string;
  email: string;
  medicalNotes: string;
  allergies: string;
  address: string;
  status: 'active' | 'inactive' | 'archived' | 'waiting_rfid';
  createdAt: Date;
  updatedAt: Date;
}

export interface Staff {
  id: string;
  staffId: string;
  rfidUid: string;
  passportPhoto: string;
  firstName: string;
  lastName: string;
  fullName: string;
  departmentId: string;
  departmentName: string;
  position: string;
  salaryNumber: string;
  phone: string;
  email: string;
  gender: 'male' | 'female';
  address: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface Parent {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  emergencyContact: string;
  emergencyPhone: string;
  address: string;
  childrenIds: string[];
  childrenNames: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  date: Date;
  checkIn: Date | null;
  checkOut: Date | null;
  status: 'present' | 'absent' | 'late' | 'early_exit';
  deviceId: string;
  rfidUid: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Device {
  id: string;
  deviceId: string;
  name: string;
  location: string;
  status: 'online' | 'offline';
  wifiSignal: number;
  firmwareVersion: string;
  batteryLevel: number;
  lastHeartbeat: Date;
  ipAddress: string;
  macAddress: string;
  config: DeviceConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface DeviceConfig {
  checkInTime: string;
  lateTime: string;
  earlyExitTime: string;
  buzzerEnabled: boolean;
  ledEnabled: boolean;
  syncInterval: number;
}

export interface RegistrationQueueItem {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  status: 'waiting' | 'scanning' | 'assigned' | 'active';
  rfidUid: string;
  requestedAt: Date;
  completedAt: Date | null;
  deviceId: string;
}

export interface SchoolSettings {
  id: string;
  schoolName: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  logo: string;
  motto: string;
  checkInTime: string;
  lateTime: string;
  earlyExitTime: string;
  currentSession: string;
  currentTerm: string;
  sessionStartDate: Date;
  sessionEndDate: Date;
  autoMarkAbsent: boolean;
  autoMarkAbsentTime: string;
  allowEarlyCheckIn: boolean;
  allowLateCheckIn: boolean;
  notifyParents: boolean;
  notifyMethod: 'sms' | 'email' | 'whatsapp';
  createdAt: Date;
  updatedAt: Date;
}

export interface AcademicClass {
  id: string;
  name: string;
  level: string;
  section: string;
  classTeacherId: string;
  classTeacherName: string;
  capacity: number;
  studentCount: number;
  roomNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headId: string;
  headName: string;
  description: string;
  staffCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  userId: string;
  link: string;
  createdAt: Date;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalParents: number;
  attendanceToday: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  devicesOnline: number;
  devicesOffline: number;
  waitingRfid: number;
  recentActivity: ActivityLog[];
  attendanceTrend: { date: string; present: number; absent: number; late: number }[];
}

export interface ReportData {
  dateRange: { start: Date; end: Date };
  summary: {
    totalDays: number;
    totalStudents: number;
    averageAttendance: number;
    totalPresent: number;
    totalAbsent: number;
    totalLate: number;
  };
  dailyData: {
    date: string;
    present: number;
    absent: number;
    late: number;
    total: number;
  }[];
  classData: {
    className: string;
    present: number;
    absent: number;
    late: number;
    total: number;
    percentage: number;
  }[];
  studentData: {
    studentId: string;
    studentName: string;
    className: string;
    present: number;
    absent: number;
    late: number;
    total: number;
    percentage: number;
  }[];
}

export interface NavItem {
  label: string;
  icon: string;
  path: string;
  roles: UserRole[];
}

export interface SelectOption {
  value: string;
  label: string;
}
