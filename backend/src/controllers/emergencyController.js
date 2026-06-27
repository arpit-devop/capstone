import { User } from '../models/User.js';
import { logAudit } from '../middleware/auditLogger.js';

/**
 * POST /api/emergency/trigger
 * Logs an emergency event and returns confirmation.
 * In production, this would send SMS/email/push notifications to emergency contacts.
 */
export const triggerEmergency = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { location, message } = req.body;

    logAudit({
      userId: user._id,
      action: 'EMERGENCY_TRIGGER',
      resource: '/api/emergency/trigger',
      details: {
        location: location || null,
        message: message || 'Emergency SOS triggered',
        contactsNotified: user.emergencyContacts?.length || 0,
      },
      req,
    });

    // In production: send SMS, email, push notification to contacts
    const contacts = user.emergencyContacts || [];

    res.json({
      message: 'Emergency SOS triggered successfully',
      contactsNotified: contacts.length,
      contacts: contacts.map(c => ({ name: c.name, relationship: c.relationship })),
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger emergency', details: error.message });
  }
};

/**
 * GET /api/emergency/contacts
 * Returns the user's emergency contacts.
 */
export const getEmergencyContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('emergencyContacts');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ contacts: user.emergencyContacts || [] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch contacts', details: error.message });
  }
};

/**
 * PUT /api/emergency/contacts
 * Update emergency contacts.
 */
export const updateEmergencyContacts = async (req, res) => {
  try {
    const { contacts } = req.body;

    if (!Array.isArray(contacts)) {
      return res.status(400).json({ error: 'contacts must be an array' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { emergencyContacts: contacts } },
      { new: true }
    ).select('emergencyContacts');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    logAudit({
      userId: req.user._id,
      action: 'EMERGENCY_CONTACTS_UPDATE',
      resource: '/api/emergency/contacts',
      details: { count: contacts.length },
      req,
    });

    res.json({
      message: 'Emergency contacts updated',
      contacts: user.emergencyContacts,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update contacts', details: error.message });
  }
};
