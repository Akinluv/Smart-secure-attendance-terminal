import { useState, useEffect } from 'react';
import { subscribeToDevices, restartDevice, syncDevice, updateDevice } from '@/services/deviceService';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import type { Device } from '@/types';
import { Monitor, Wifi, WifiOff, RotateCw, RefreshCw, Battery, Signal, Settings } from 'lucide-react';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [showConfigDialog, setShowConfigDialog] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeDevices();
    return unsubscribe;
  }, []);

  const subscribeDevices = () => {
    return subscribeToDevices((data) => {
      setDevices(data);
    });
  };

  const handleRestart = async (deviceId: string) => {
    try {
      await restartDevice(deviceId);
      toast.success('Restart command sent');
    } catch (error) {
      toast.error('Failed to restart device');
    }
  };

  const handleSync = async (deviceId: string) => {
    try {
      await syncDevice(deviceId);
      toast.success('Sync command sent');
    } catch (error) {
      toast.error('Failed to sync device');
    }
  };

  const handleSaveConfig = async () => {
    if (!selectedDevice) return;
    try {
      await updateDevice(selectedDevice.id, { config: selectedDevice.config });
      toast.success('Configuration saved');
      setShowConfigDialog(false);
    } catch (error) {
      toast.error('Failed to save configuration');
    }
  };

  const onlineCount = devices.filter((d) => d.status === 'online').length;
  const offlineCount = devices.filter((d) => d.status === 'offline').length;

  const getBatteryColor = (level: number) => {
    if (level > 60) return 'text-[#10B981]';
    if (level > 30) return 'text-[#F59E0B]';
    return 'text-[#EF4444]';
  };

  const getSignalColor = (signal: number) => {
    if (signal > 70) return 'text-[#10B981]';
    if (signal > 40) return 'text-[#F59E0B]';
    return 'text-[#EF4444]';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111827] flex items-center gap-2">
          <Monitor className="w-7 h-7 text-[#0B7A3B]" />
          Device Management
        </h1>
        <p className="text-[#4B5563] mt-1">Monitor and manage ESP32 attendance devices</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#D1FAE5] rounded-xl flex items-center justify-center">
              <Monitor className="w-6 h-6 text-[#065F2A]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#111827]">{devices.length}</p>
              <p className="text-sm text-[#4B5563]">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#D1FAE5] rounded-xl flex items-center justify-center">
              <Wifi className="w-6 h-6 text-[#065F2A]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#10B981]">{onlineCount}</p>
              <p className="text-sm text-[#4B5563]">Online</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/80 backdrop-blur border-[#0B7A3B]/10">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#FEE2E2] rounded-xl flex items-center justify-center">
              <WifiOff className="w-6 h-6 text-[#991B1B]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#EF4444]">{offlineCount}</p>
              <p className="text-sm text-[#4B5563]">Offline</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => (
          <Card key={device.id} className={`bg-white/80 backdrop-blur border-[#0B7A3B]/10 hover:shadow-lg transition-all ${device.status === 'offline' ? 'opacity-75' : ''}`}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${device.status === 'online' ? 'bg-[#D1FAE5]' : 'bg-[#FEE2E2]'}`}>
                    <Monitor className={`w-5 h-5 ${device.status === 'online' ? 'text-[#065F2A]' : 'text-[#991B1B]'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#111827]">{device.name}</h3>
                    <p className="text-xs text-[#9CA3AF] font-mono">{device.deviceId}</p>
                  </div>
                </div>
                <Badge className={`${device.status === 'online' ? 'bg-[#D1FAE5] text-[#065F2A]' : 'bg-[#FEE2E2] text-[#991B1B]'} capitalize border-0`}>
                  {device.status}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                <div className="flex items-center gap-2">
                  <Signal className={`w-4 h-4 ${getSignalColor(device.wifiSignal)}`} />
                  <span className="text-[#4B5563]">{device.wifiSignal}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Battery className={`w-4 h-4 ${getBatteryColor(device.batteryLevel)}`} />
                  <span className="text-[#4B5563]">{device.batteryLevel}%</span>
                </div>
                <div className="col-span-2 text-xs text-[#9CA3AF]">
                  Firmware: <span className="font-mono text-[#4B5563]">{device.firmwareVersion}</span>
                </div>
                <div className="col-span-2 text-xs text-[#9CA3AF]">
                  Last Heartbeat: <span className="text-[#4B5563]">{device.lastHeartbeat ? new Date(device.lastHeartbeat).toLocaleTimeString() : 'Never'}</span>
                </div>
                <div className="col-span-2 text-xs text-[#9CA3AF]">
                  Location: <span className="text-[#4B5563]">{device.location}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRestart(device.id)}
                  className="flex-1 border-[#0B7A3B]/20 text-[#0B7A3B] hover:bg-[#D1FAE5]/50"
                >
                  <RotateCw className="w-3 h-3 mr-1" /> Restart
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleSync(device.id)}
                  className="flex-1 border-[#0B7A3B]/20 text-[#0B7A3B] hover:bg-[#D1FAE5]/50"
                >
                  <RefreshCw className="w-3 h-3 mr-1" /> Sync
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setSelectedDevice(device); setShowConfigDialog(true); }}
                  className="border-[#0B7A3B]/20 text-[#0B7A3B] hover:bg-[#D1FAE5]/50"
                >
                  <Settings className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {devices.length === 0 && (
        <div className="text-center py-12">
          <Monitor className="w-12 h-12 text-[#D1FAE5] mx-auto mb-3" />
          <p className="text-[#4B5563]">No devices registered</p>
        </div>
      )}

      {/* Config Dialog */}
      <Dialog open={showConfigDialog} onOpenChange={setShowConfigDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Device Configuration</DialogTitle></DialogHeader>
          {selectedDevice && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Check-in Time</Label>
                  <Input
                    type="time"
                    value={selectedDevice.config?.checkInTime || '08:00'}
                    onChange={(e) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, checkInTime: e.target.value } })}
                  />
                </div>
                <div className="space-y-2"><Label>Late Time</Label>
                  <Input
                    type="time"
                    value={selectedDevice.config?.lateTime || '08:30'}
                    onChange={(e) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, lateTime: e.target.value } })}
                  />
                </div>
                <div className="space-y-2"><Label>Early Exit Time</Label>
                  <Input
                    type="time"
                    value={selectedDevice.config?.earlyExitTime || '14:00'}
                    onChange={(e) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, earlyExitTime: e.target.value } })}
                  />
                </div>
                <div className="space-y-2"><Label>Sync Interval (min)</Label>
                  <Input
                    type="number"
                    value={selectedDevice.config?.syncInterval || 5}
                    onChange={(e) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, syncInterval: Number(e.target.value) } })}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-lg">
                <Label>Buzzer</Label>
                <Switch
                  checked={selectedDevice.config?.buzzerEnabled ?? true}
                  onCheckedChange={(v) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, buzzerEnabled: v } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-[#F8FAF9] rounded-lg">
                <Label>LED Indicator</Label>
                <Switch
                  checked={selectedDevice.config?.ledEnabled ?? true}
                  onCheckedChange={(v) => setSelectedDevice({ ...selectedDevice, config: { ...selectedDevice.config, ledEnabled: v } })}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowConfigDialog(false)}>Cancel</Button>
                <Button onClick={handleSaveConfig} className="bg-[#0B7A3B] hover:bg-[#065F2A]">Save Configuration</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
