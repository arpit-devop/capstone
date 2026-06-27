import { Alert } from '../models/Alert.js';
import { getIO } from '../config/socket.js';

// GET /api/alerts
export const getAlerts = async (req, res) => {
  try {
    const userId = req.query.userId;
    if (!userId) return res.status(400).json({ error: 'userId is required' });

    // Fetch active alerts for the user
    const activeAlerts = await Alert.find({ userId, status: 'active' }).sort({ timestamp: -1 });
    
    // Map to expected frontend format
    const formattedAlerts = activeAlerts.map(a => ({
      id: a._id,
      type: a.type,
      title: a.title,
      message: a.message,
      time: a.timestamp.toLocaleString(), // Simplified formatting, ideally done on frontend
      dismissed: a.status === 'dismissed',
      createdAt: a.timestamp,
    }));

    res.json(formattedAlerts);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching alerts', details: error.message });
  }
};

// POST /api/alerts
export const createAlert = async (req, res) => {
  try {
    const { userId, type, title, message } = req.body;

    if (!userId || !type || !title || !message) {
      return res.status(400).json({ error: 'userId, type, title, and message are required' });
    }

    const alert = await Alert.create({
      userId,
      type,
      title,
      message,
      timestamp: req.body.timestamp || Date.now(), // Allow custom timestamp for seeding
    });

    const newAlertPayload = {
      id: alert._id,
      type: alert.type,
      title: alert.title,
      message: alert.message,
      time: 'Just now',
      dismissed: false,
      createdAt: alert.timestamp,
    };

    // Broadcast the new alert instantly
    const io = getIO();
    io.to(userId.toString()).emit('alert-triggered', newAlertPayload);

    res.status(201).json(newAlertPayload);
  } catch (error) {
    res.status(500).json({ error: 'Server error creating alert', details: error.message });
  }
};

// PATCH /api/alerts/:id/dismiss
export const dismissAlert = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id);
    
    if (!alert) {
      return res.status(404).json({ error: 'Alert not found' });
    }

    alert.status = 'dismissed';
    await alert.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error dismissing alert', details: error.message });
  }
};
