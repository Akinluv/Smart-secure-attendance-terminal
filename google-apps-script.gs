/**
 * De-Best Gloryland School - Google Sheets Integration
 * Smart Attendance System - Automatic Backup Script
 * 
 * Deployment Instructions:
 * 1. Open Google Sheets and create a new spreadsheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete the default code and paste this entire script
 * 4. Save the project with a name (e.g., "DeBestAttendanceBackup")
 * 5. Set up Firebase credentials in Project Properties (File > Project Properties > Script Properties)
 *    - Add property: FIREBASE_PROJECT_ID = ssat-enterprise
 *    - Add property: FIREBASE_API_KEY = your_api_key
 * 6. Run the initializeSheet() function once to set up headers
 * 7. Set up a time-driven trigger to run syncAttendance() periodically
 *    - Click the clock icon (Triggers) on the left
 *    - Add Trigger: choose syncAttendance, time-driven, every 5 minutes
 * 8. Authorize the script when prompted
 */

// =====================
// CONFIGURATION
// =====================
const CONFIG = {
  FIREBASE_PROJECT_ID: 'ssat-enterprise',
  SHEET_NAME: 'Attendance Log',
  HEADERS: [
    'Date',
    'Time',
    'Student ID',
    'Student Name',
    'Class',
    'Status',
    'Check In',
    'Check Out',
    'Device ID',
    'RFID UID',
    'Notes',
    'Synced At'
  ]
};

// =====================
// SHEET INITIALIZATION
// =====================
function initializeSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }
  
  // Clear existing content
  sheet.clear();
  
  // Set headers
  const headerRange = sheet.getRange(1, 1, 1, CONFIG.HEADERS.length);
  headerRange.setValues([CONFIG.HEADERS]);
  
  // Format headers
  headerRange.setFontWeight('bold')
    .setBackground('#0B7A3B')
    .setFontColor('#FFFFFF')
    .setHorizontalAlignment('center');
  
  // Set column widths
  const columnWidths = [100, 80, 120, 150, 100, 80, 80, 80, 120, 150, 200, 150];
  columnWidths.forEach((width, index) => {
    sheet.setColumnWidth(index + 1, width);
  });
  
  // Freeze header row
  sheet.setFrozenRows(1);
  
  // Add filter
  sheet.getRange(1, 1, 1, CONFIG.HEADERS.length).createFilter();
  
  SpreadsheetApp.getUi().alert('Sheet initialized successfully!');
}

// =====================
// FIREBASE SYNC
// =====================
function syncAttendance() {
  try {
    // Fetch attendance data from Firebase Cloud Function
    const url = `https://us-central1-${CONFIG.FIREBASE_PROJECT_ID}.cloudfunctions.net/api/attendance/export`;
    
    const response = UrlFetchApp.fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + ScriptApp.getOAuthToken(),
        'Content-Type': 'application/json'
      },
      muteHttpExceptions: true
    });
    
    if (response.getResponseCode() !== 200) {
      console.error('Failed to fetch data:', response.getContentText());
      return;
    }
    
    const data = JSON.parse(response.getContentText());
    
    if (!data.success || !data.data || data.data.length === 0) {
      console.log('No new attendance records to sync');
      return;
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
    
    if (!sheet) {
      initializeSheet();
      return syncAttendance();
    }
    
    // Get existing record IDs to avoid duplicates
    const lastRow = sheet.getLastRow();
    const existingData = lastRow > 1 
      ? sheet.getRange(2, 1, lastRow - 1, CONFIG.HEADERS.length).getValues()
      : [];
    
    const existingKeys = new Set(
      existingData.map(row => `${row[0]}_${row[2]}_${row[6]}`)
    );
    
    // Filter out duplicates
    const newRecords = data.data.filter((record) => {
      const checkInTime = record.checkIn 
        ? new Date(record.checkIn).toLocaleTimeString() 
        : '';
      const key = `${record.date}_${record.studentId}_${checkInTime}`;
      return !existingKeys.has(key);
    });
    
    if (newRecords.length === 0) {
      console.log('No new records to add');
      return;
    }
    
    // Prepare rows
    const rows = newRecords.map((record) => [
      record.date ? new Date(record.date).toLocaleDateString() : '',
      record.date ? new Date(record.date).toLocaleTimeString() : '',
      record.studentId || '',
      record.studentName || '',
      record.className || '',
      record.status || '',
      record.checkIn ? new Date(record.checkIn).toLocaleTimeString() : '',
      record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '',
      record.deviceId || '',
      record.rfidUid || '',
      record.notes || '',
      new Date().toLocaleString()
    ]);
    
    // Append rows
    const startRow = lastRow + 1;
    sheet.getRange(startRow, 1, rows.length, CONFIG.HEADERS.length).setValues(rows);
    
    // Apply formatting based on status
    rows.forEach((row, index) => {
      const rowNum = startRow + index;
      const status = row[5];
      
      if (status === 'present') {
        sheet.getRange(rowNum, 6).setBackground('#D1FAE5').setFontColor('#065F2A');
      } else if (status === 'absent') {
        sheet.getRange(rowNum, 6).setBackground('#FEE2E2').setFontColor('#991B1B');
      } else if (status === 'late') {
        sheet.getRange(rowNum, 6).setBackground('#FEF3C7').setFontColor('#92400E');
      }
    });
    
    console.log(`Synced ${rows.length} new attendance records`);
    
  } catch (error) {
    console.error('Error syncing attendance:', error);
  }
}

// =====================
// MANUAL SYNC TRIGGER
// =====================
function manualSync() {
  syncAttendance();
  SpreadsheetApp.getUi().alert('Manual sync completed! Check the log for details.');
}

// =====================
// GENERATE SUMMARY REPORT
// =====================
function generateSummaryReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  
  if (!sheet || sheet.getLastRow() <= 1) {
    SpreadsheetApp.getUi().alert('No attendance data found!');
    return;
  }
  
  const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, CONFIG.HEADERS.length).getValues();
  
  // Calculate statistics
  const totalRecords = data.length;
  const present = data.filter(row => row[5] === 'present').length;
  const absent = data.filter(row => row[5] === 'absent').length;
  const late = data.filter(row => row[5] === 'late').length;
  const attendanceRate = totalRecords > 0 ? ((present / totalRecords) * 100).toFixed(2) : 0;
  
  // Create or update summary sheet
  let summarySheet = ss.getSheetByName('Summary Report');
  if (!summarySheet) {
    summarySheet = ss.insertSheet('Summary Report');
  }
  summarySheet.clear();
  
  const summaryData = [
    ['De-Best Gloryland School - Attendance Summary Report'],
    ['Generated:', new Date().toLocaleString()],
    [''],
    ['Metric', 'Value'],
    ['Total Records', totalRecords],
    ['Present', present],
    ['Absent', absent],
    ['Late', late],
    ['Attendance Rate', attendanceRate + '%'],
  ];
  
  summarySheet.getRange(1, 1, summaryData.length, 2).setValues(summaryData);
  summarySheet.getRange(1, 1).setFontWeight('bold').setFontSize(14);
  summarySheet.getRange(4, 1, 1, 2).setFontWeight('bold').setBackground('#0B7A3B').setFontColor('#FFFFFF');
  summarySheet.autoResizeColumns(1, 2);
  
  SpreadsheetApp.getUi().alert('Summary report generated on "Summary Report" sheet!');
}

// =====================
// CREATE MENU
// =====================
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('De-Best Attendance')
    .addItem('Initialize Sheet', 'initializeSheet')
    .addItem('Sync Now', 'manualSync')
    .addItem('Generate Summary', 'generateSummaryReport')
    .addSeparator()
    .addItem('Set Up Auto Sync (5 min)', 'setupTrigger')
    .addItem('Remove Auto Sync', 'removeTrigger')
    .addToUi();
}

// =====================
// TRIGGER MANAGEMENT
// =====================
function setupTrigger() {
  // Remove existing triggers first
  removeTrigger();
  
  // Create new trigger - sync every 5 minutes
  ScriptApp.newTrigger('syncAttendance')
    .timeBased()
    .everyMinutes(5)
    .create();
  
  SpreadsheetApp.getUi().alert('Auto sync set up! Attendance will sync every 5 minutes.');
}

function removeTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'syncAttendance') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  SpreadsheetApp.getUi().alert('Auto sync removed!');
}

// =====================
// DIRECT FIRESTORE ACCESS (Alternative)
// Use this if Cloud Function endpoint is not available
// Requires Firebase Admin SDK setup with service account
// =====================
function syncFromFirestoreDirect() {
  // This requires Firebase service account credentials
  // Set up via Project Properties > Script Properties
  // Add: FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL
  
  const projectId = CONFIG.FIREBASE_PROJECT_ID;
  const accessToken = getFirebaseAccessToken();
  
  if (!accessToken) {
    console.error('Failed to get Firebase access token');
    return;
  }
  
  // Fetch from Firestore REST API
  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/attendance`;
  
  const response = UrlFetchApp.fetch(firestoreUrl, {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + accessToken,
      'Content-Type': 'application/json'
    },
    muteHttpExceptions: true
  });
  
  if (response.getResponseCode() === 200) {
    const data = JSON.parse(response.getContentText());
    console.log('Fetched', data.documents ? data.documents.length : 0, 'records from Firestore');
    // Process and write to sheet (similar to syncAttendance)
  } else {
    console.error('Firestore fetch failed:', response.getContentText());
  }
}

function getFirebaseAccessToken() {
  try {
    const scriptProperties = PropertiesService.getScriptProperties();
    const privateKey = scriptProperties.getProperty('FIREBASE_PRIVATE_KEY');
    const clientEmail = scriptProperties.getProperty('FIREBASE_CLIENT_EMAIL');
    
    if (!privateKey || !clientEmail) {
      console.error('Firebase credentials not configured');
      return null;
    }
    
    // Use ScriptApp OAuth token as fallback
    return ScriptApp.getOAuthToken();
  } catch (error) {
    console.error('Error getting access token:', error);
    return null;
  }
}
