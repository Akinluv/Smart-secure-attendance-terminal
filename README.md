# De-Best Gloryland School - Smart Attendance System

A comprehensive, production-ready Smart School Attendance System built with React, TypeScript, Firebase, and modern web technologies.

## Features

- **Role-Based Authentication**: Super Admin, Admin, Teacher, Reception, Viewer roles
- **Student Management**: Full CRUD, CSV import/export, RFID assignment, photo upload
- **Staff Management**: Full CRUD with departments and positions
- **Parent Management**: CRUD with student linking, emergency contacts
- **RFID Registration**: Complete workflow from waiting to active
- **Live Attendance**: Real-time monitoring with hourly charts
- **Device Management**: ESP32 device grid with heartbeat, restart, sync
- **Reports**: Daily/Weekly/Monthly/Yearly with CSV/PDF export
- **Settings**: School info, attendance config, classes, departments
- **Firebase Cloud Functions**: Complete backend API
- **Google Sheets Integration**: Automatic backup script

## Tech Stack

- React 18 + TypeScript + Vite
- TailwindCSS + shadcn/ui
- Firebase (Auth, Firestore, Storage, Functions)
- React Router DOM
- Recharts (charts)
- jsPDF + PapaParse (export)
- Lucide React (icons)

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Topbar.tsx
│   │   └── ui/           (shadcn components)
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── hooks/
│   ├── lib/
│   │   └── firebase.ts
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── ForgotPasswordPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── StudentsPage.tsx
│   │   ├── StaffPage.tsx
│   │   ├── ParentsPage.tsx
│   │   ├── RfidRegistrationPage.tsx
│   │   ├── LiveAttendancePage.tsx
│   │   ├── DevicesPage.tsx
│   │   ├── ReportsPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── ProfilePage.tsx
│   ├── services/
│   │   ├── studentService.ts
│   │   ├── staffService.ts
│   │   ├── parentService.ts
│   │   ├── attendanceService.ts
│   │   ├── deviceService.ts
│   │   ├── settingsService.ts
│   │   ├── classService.ts
│   │   ├── departmentService.ts
│   │   ├── queueService.ts
│   │   ├── activityService.ts
│   │   └── dashboardService.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   └── main.tsx
├── functions/
│   └── src/
│       ├── index.ts
│       ├── types.ts
│       ├── utils.ts
│       ├── attendance.ts
│       ├── registration.ts
│       ├── heartbeat.ts
│       ├── sync.ts
│       ├── settings.ts
│       ├── deviceAuth.ts
│       └── firestore.ts
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── firebase.json
├── .firebaserc
└── google-apps-script.gs
```

## Deployment

### 1. Firebase Setup

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not already done)
firebase init
```

### 2. Environment Variables

Create a `.env` file in the project root:

```env
VITE_FIREBASE_API_KEY=AIzaSyCCjyfomc0GQGbWOT7JPWYEcEu1nRjpA-M
VITE_FIREBASE_AUTH_DOMAIN=ssat-enterprise.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=ssat-enterprise
VITE_FIREBASE_STORAGE_BUCKET=ssat-enterprise.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=597311688468
VITE_FIREBASE_APP_ID=1:597311688468:web:662ac62ce882877b09fc01
```

### 3. Deploy Cloud Functions

```bash
cd functions
npm install
npm run build
firebase deploy --only functions
```

### 4. Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### 5. Deploy Storage Rules

```bash
firebase deploy --only storage
```

### 6. Build and Deploy Hosting

```bash
# In project root
npm install
npm run build
firebase deploy --only hosting
```

## ESP32 Communication

The ESP32 communicates with Firebase Cloud Functions only. It never writes directly to Firestore.

### Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/device/auth` | POST | Authenticate device |
| `/api/device/heartbeat` | POST | Send heartbeat |
| `/api/device/settings` | GET | Get device settings |
| `/api/attendance/mark` | POST | Mark attendance |
| `/api/attendance/sync` | POST | Sync offline attendance |
| `/api/registration/request` | POST | Request next registration |
| `/api/registration/complete` | POST | Complete RFID registration |

### Device Authentication

```
POST /api/device/auth
{
  "deviceId": "ESP32-001",
  "macAddress": "AA:BB:CC:DD:EE:FF",
  "secretKey": "your-secret-key"
}
```

### Mark Attendance

```
POST /api/attendance/mark
{
  "rfidUid": "A1B2C3D4",
  "deviceId": "ESP32-001",
  "timestamp": "2024-01-15T08:15:00.000Z",
  "type": "check_in"
}
```

## Google Sheets Integration

See `google-apps-script.gs` for the complete Google Apps Script.

1. Create a new Google Sheet
2. Open Extensions > Apps Script
3. Paste the script content
4. Run `initializeSheet()` once
5. Set up time-driven trigger for `syncAttendance()`

## License

Copyright (c) 2024 De-Best Gloryland School. All rights reserved.
