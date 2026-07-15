import { useState, useEffect } from 'react';
import { subscribeToQueue, updateQueueItem, getNextInQueue, addToQueue } from '@/services/queueService';
import { assignRfid, getAllStudents } from '@/services/studentService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import type { RegistrationQueueItem, Student } from '@/types';
import { CreditCard, Users, CheckCircle, Clock, ArrowRight, RefreshCw } from 'lucide-react';

export default function RfidRegistrationPage() {
  const [queue, setQueue] = useState<RegistrationQueueItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [currentStudent, setCurrentStudent] = useState<RegistrationQueueItem | null>(null);
  const [manualRfid, setManualRfid] = useState('');
  const setIsProcessing = (v: boolean) => { console.log('processing:', v); };

  useEffect(() => {
    const unsubscribe = subscribeToQueue((items) => {
      setQueue(items);
    });
    loadStudents();
    return unsubscribe;
  }, []);

  useEffect(() => {
    const waiting = queue.filter((q) => q.status === 'waiting');
    if (waiting.length > 0 && !currentStudent) {
      setCurrentStudent(waiting[0]);
    }
  }, [queue]);

  const loadStudents = async () => {
    const data = await getAllStudents();
    setStudents(data.filter((s) => s.status === 'waiting_rfid'));
  };

  const handleProcessNext = async () => {
    setIsProcessing(true);
    try {
      const next = await getNextInQueue();
      if (next) {
        setCurrentStudent(next);
        await updateQueueItem(next.id, { status: 'scanning' });
      } else {
        toast.info('No students waiting in queue');
        setCurrentStudent(null);
      }
    } catch (error) {
      toast.error('Failed to get next student');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualAssign = async () => {
    if (!currentStudent || !manualRfid) {
      toast.error('Please enter RFID UID');
      return;
    }
    try {
      await assignRfid(currentStudent.studentId, manualRfid);
      await updateQueueItem(currentStudent.id, { status: 'assigned', rfidUid: manualRfid });
      toast.success(`RFID ${manualRfid} assigned to ${currentStudent.studentName}`);
      setManualRfid('');
      setCurrentStudent(null);
      handleProcessNext();
    } catch (error) {
      toast.error('Failed to assign RFID');
    }
  };

  const handleAddToQueue = async (student: Student) => {
    try {
      await addToQueue({
        studentId: student.id,
        studentName: student.fullName,
        className: student.className,
        deviceId: '',
        status: 'waiting',
        rfidUid: '',
      });
      toast.success(`${student.fullName} added to queue`);
    } catch (error) {
      toast.error('Failed to add to queue');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-[#FEF3C7] text-[#92400E]';
      case 'scanning': return 'bg-[#DBEAFE] text-[#1E40AF]';
      case 'assigned': return 'bg-[#D1FAE5] text-[#065F2A]';
      case 'active': return 'bg-[#D1FAE5] text-[#065F2A]';
      default: return 'bg-[#E5E7EB] text-[#374151]';
    }
  };

  const waitingCount = queue.filter((q) => q.status === 'waiting').length;
  const scanningCount = queue.filter((q) => q.status === 'scanning').length;
  const assignedCount = queue.filter((q) => q.status === 'assigned' || q.status === 'active').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
          <CreditCard className="w-7 h-7 text-[#0B7A3B]" />
          RFID Registration
        </h1>
        <p className="text-[#4B5563] mt-1">Manage RFID card assignments for students and staff</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FEF3C7] rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-[#92400E]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{waitingCount}</p>
              <p className="text-sm text-[#4B5563]">Waiting</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#DBEAFE] rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-[#1E40AF]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{scanningCount}</p>
              <p className="text-sm text-[#4B5563]">Scanning</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#D1FAE5] rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-[#065F2A]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{assignedCount}</p>
              <p className="text-sm text-[#4B5563]">Assigned Today</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Student Card */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0B7A3B]" />
              Current Registration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentStudent ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-[#F8FAF9] rounded-xl">
                  <div className="w-16 h-16 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-2xl">
                    {currentStudent.studentName?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#111827]">{currentStudent.studentName}</h3>
                    <p className="text-sm text-[#4B5563]">{currentStudent.className}</p>
                    <Badge className={`${getStatusColor(currentStudent.status)} capitalize border-0 mt-1`}>
                      {currentStudent.status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-[#111827]">Enter RFID UID</label>
                  <div className="flex gap-2">
                    <Input
                      value={manualRfid}
                      onChange={(e) => setManualRfid(e.target.value)}
                      placeholder="Scan or type RFID UID..."
                      className="flex-1 border-[#0B7A3B]/20 font-mono"
                    />
                    <Button onClick={handleManualAssign} className="bg-[#0B7A3B] hover:bg-[#065F2A]">
                      <CheckCircle className="w-4 h-4 mr-1" /> Assign
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-[#4B5563] bg-[#FEF3C7]/30 p-3 rounded-lg">
                  <ArrowRight className="w-4 h-4 text-[#92400E]" />
                  <span>After assigning, the next student in queue will appear automatically.</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" />
                <p className="text-[#4B5563]">No student currently being processed</p>
                <Button onClick={handleProcessNext} className="mt-4 bg-[#0B7A3B] hover:bg-[#065F2A]">
                  <RefreshCw className="w-4 h-4 mr-2" /> Process Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Queue List */}
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-[#0B7A3B]" />
              Registration Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {queue.length === 0 ? (
                <p className="text-center text-[#4B5563] py-8">Queue is empty</p>
              ) : (
                queue.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      currentStudent?.id === item.id ? 'bg-[#D1FAE5]/50 border border-[#0B7A3B]/20' : 'bg-[#F8FAF9] hover:bg-[#F8FAF9]/80'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#D1FAE5] flex items-center justify-center text-[#0B7A3B] font-bold text-sm flex-shrink-0">
                      {item.studentName?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#111827] truncate">{item.studentName}</p>
                      <p className="text-xs text-[#9CA3AF]">{item.className}</p>
                    </div>
                    <Badge className={`${getStatusColor(item.status)} capitalize border-0 text-xs`}>
                      {item.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students Waiting for RFID */}
      <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
        <CardHeader>
          <CardTitle className="text-lg">Students Without RFID ({students.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {students.slice(0, 12).map((student) => (
              <div key={student.id} className="flex items-center gap-3 p-3 bg-[#F8FAF9] rounded-lg">
                <div className="w-10 h-10 rounded-full bg-[#FEF3C7] flex items-center justify-center text-[#92400E] font-bold text-sm flex-shrink-0">
                  {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#111827] truncate">{student.fullName}</p>
                  <p className="text-xs text-[#9CA3AF]">{student.className}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAddToQueue(student)}
                  className="border-[#0B7A3B]/20 text-[#0B7A3B] text-xs"
                >
                  Add to Queue
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
