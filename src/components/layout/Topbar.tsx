import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Bell, Search } from 'lucide-react';

export default function Topbar() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: 'New Student Registration', message: 'A new student has been registered', time: '5 min ago', read: false },
    { id: 2, title: 'Device Offline', message: 'Device ESP32-001 is offline', time: '15 min ago', read: false },
    { id: 3, title: 'Attendance Complete', message: 'Today\'s attendance has been marked', time: '1 hour ago', read: true },
  ];

  return (
    <header className="fixed top-0 right-0 left-0 z-30 h-16 bg-white/70 backdrop-blur-xl border-b border-[#0B7A3B]/10 shadow-sm">
      <div className="h-full flex items-center justify-between px-6">
        {/* Left - School Name */}
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-[#0B7A3B] hidden md:block">
            De-Best Gloryland School
          </h2>
          <span className="hidden md:inline text-[#4B5563]">|</span>
          <span className="text-sm text-[#4B5563] hidden lg:block">
            Smart Attendance System
          </span>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="hidden md:flex items-center bg-[#F8FAF9] rounded-lg px-3 py-1.5 border border-[#0B7A3B]/10 focus-within:border-[#0B7A3B]/30 transition-colors">
            <Search className="w-4 h-4 text-[#4B5563] mr-2" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent text-sm text-[#111827] placeholder-[#9CA3AF] outline-none w-48"
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-[#D1FAE5]/50 transition-colors"
            >
              <Bell className="w-5 h-5 text-[#4B5563]" />
              {notifications.some((n) => !n.read) && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-[#EF4444] rounded-full" />
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-[#0B7A3B]/10 overflow-hidden z-50">
                <div className="p-3 border-b border-[#0B7A3B]/10">
                  <h3 className="font-semibold text-sm text-[#111827]">Notifications</h3>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 border-b border-[#0B7A3B]/5 hover:bg-[#F8FAF9] cursor-pointer transition-colors ${
                        !n.read ? 'bg-[#D1FAE5]/20' : ''
                      }`}
                    >
                      <p className="text-sm font-medium text-[#111827]">{n.title}</p>
                      <p className="text-xs text-[#4B5563] mt-0.5">{n.message}</p>
                      <p className="text-xs text-[#9CA3AF] mt-1">{n.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User */}
          <button
            onClick={() => navigate('/profile')}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#D1FAE5]/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#0B7A3B] flex items-center justify-center text-white text-sm font-bold">
              {userData?.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-[#111827] leading-tight">{userData?.displayName || 'User'}</p>
              <p className="text-xs text-[#4B5563] capitalize leading-tight">{userData?.role?.replace('_', ' ') || 'Admin'}</p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
