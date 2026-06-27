import { User } from '../models/User.js';
import { getIO } from '../config/socket.js';
import {
  sendHealthAlertEmail,
  sendSOSEmail,
  sendDailyReportEmail,
  sendWelcomeEmail,
  sendNotificationEmail,
} from '../utils/emailService.js';

// In-memory notification log (keeps recent session history fast, ideal for UI)
let notificationLog = [];

// GET /api/notifications/preferences
export const getPreferences = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId || userId === 'default') {
      return res.status(400).json({ error: 'Valid userId is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user.notificationPreferences);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching preferences', details: error.message });
  }
};

// PUT /api/notifications/preferences
export const updatePreferences = async (req, res) => {
  try {
    const userId = req.body.userId;
    const prefs = req.body.preferences;

    if (!userId || userId === 'default') {
      return res.status(400).json({ error: 'Valid userId is required' });
    }

    if (!prefs) {
      return res.status(400).json({ error: 'preferences object is required' });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { notificationPreferences: prefs },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Notification preferences updated',
      preferences: user.notificationPreferences,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error updating preferences', details: error.message });
  }
};

// Helper to validate Gmail
const isGmail = (email) => {
  return email && email.toLowerCase().endsWith('@gmail.com');
};

// POST /api/notifications/send-alert
export const sendAlertNotification = async (req, res) => {
  const { to, patientName, alertType, title, message, vitals } = req.body;

  if (!to || !title || !message) {
    return res.status(400).json({ error: 'to, title, and message are required' });
  }

  // Strict Requirement: Only allow @gmail.com
  if (!isGmail(to)) {
    return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for notifications' });
  }

  const result = await sendHealthAlertEmail({
    to,
    patientName,
    alertType: alertType || 'warning',
    title,
    message,
    vitals,
  });

  // Log the notification
  notificationLog.unshift({
    id: Date.now().toString(),
    type: 'alert',
    alertType: alertType || 'warning',
    to,
    title,
    message,
    status: result.success ? 'sent' : 'failed',
    error: result.error,
    timestamp: new Date().toISOString(),
  });

  if (notificationLog.length > 200) notificationLog = notificationLog.slice(0, 200);

  if (result.success) {
    res.json({ message: 'Alert email sent', ...result });
  } else {
    res.status(500).json({ error: 'Failed to send email', ...result });
  }
};

// POST /api/notifications/send-sos
export const sendSOSNotification = async (req, res) => {
  const { to, patientName, location, patientId } = req.body;

  if (!to) {
    return res.status(400).json({ error: 'to (email address) is required' });
  }

  // Strict Requirement: Only allow @gmail.com
  if (!isGmail(to)) {
    return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for SOS alerts' });
  }

  const result = await sendSOSEmail({ to, patientName, location });

  notificationLog.unshift({
    id: Date.now().toString(),
    type: 'sos',
    to,
    patientName,
    status: result.success ? 'sent' : 'failed',
    error: result.error,
    timestamp: new Date().toISOString(),
  });

  // Broadcast SOS over WebSockets to family members instantly
  if (patientId) {
    const io = getIO();
    io.to(patientId.toString()).emit('sos-alert', { patientName, location, time: new Date().toISOString() });
  }

  if (result.success) {
    res.json({ message: 'SOS email sent', ...result });
  } else {
    res.status(500).json({ error: 'Failed to send SOS email', ...result });
  }
};

// POST /api/notifications/send-report
export const sendReportNotification = async (req, res) => {
  const { to, patientName, stats } = req.body;

  if (!to) {
    return res.status(400).json({ error: 'to (email address) is required' });
  }

  // Strict Requirement: Only allow @gmail.com
  if (!isGmail(to)) {
    return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for reports' });
  }

  const result = await sendDailyReportEmail({ to, patientName, stats });

  notificationLog.unshift({
    id: Date.now().toString(),
    type: 'report',
    to,
    status: result.success ? 'sent' : 'failed',
    error: result.error,
    timestamp: new Date().toISOString(),
  });

  if (result.success) {
    res.json({ message: 'Report email sent', ...result });
  } else {
    res.status(500).json({ error: 'Failed to send report email', ...result });
  }
};

// POST /api/notifications/send-welcome
export const sendWelcomeNotification = async (req, res) => {
  const { to, name, role } = req.body;

  if (!to || !name) {
    return res.status(400).json({ error: 'to and name are required' });
  }

  // Strict Requirement: Only allow @gmail.com
  if (!isGmail(to)) {
    return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for welcome emails' });
  }

  const result = await sendWelcomeEmail({ to, name, role });

  if (result.success) {
    res.json({ message: 'Welcome email sent', ...result });
  } else {
    res.status(500).json({ error: 'Failed to send welcome email', ...result });
  }
};

// POST /api/notifications/test
export const sendTestNotification = async (req, res) => {
  const { to } = req.body;

  if (!to) {
    return res.status(400).json({ error: 'to (email address) is required' });
  }

  // Strict Requirement: Only allow @gmail.com
  if (!isGmail(to)) {
    return res.status(400).json({ error: 'Only @gmail.com email addresses are allowed for test emails' });
  }

  const result = await sendNotificationEmail({
    to,
    subject: '🧪 Medipot Test Notification',
    title: 'Test Notification',
    message: 'This is a test notification from Medipot. If you received this, your email notifications are configured correctly!',
    actionUrl: '#',
    actionLabel: 'Open Medipot',
  });

  if (result.success) {
    res.json({ message: 'Test email sent successfully', ...result });
  } else {
    res.status(500).json({ error: 'Failed to send test email', ...result });
  }
};

// GET /api/notifications/log
export const getNotificationLog = (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  res.json(notificationLog.slice(0, limit));
};
