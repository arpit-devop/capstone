import { User } from '../models/User.js';
import { logAudit } from '../middleware/auditLogger.js';
import { sendSOSEmail } from '../utils/emailService.js';
import { getIO } from '../config/socket.js';

const isGmail = (email) => typeof email === 'string' && email.toLowerCase().endsWith('@gmail.com');

/**
 * POST /api/emergency/trigger
 * Sends a real SOS email to every emergency contact that has a Gmail address
 * on file, and broadcasts a socket event so any connected family dashboard
 * updates instantly. Contacts without an email on file can't be reached this
 * way (no SMS provider is configured) and are reported back as "skipped".
 */
export const triggerEmergency = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { location, message } = req.body;
    const contacts = user.emergencyContacts || [];

    const emailable = contacts.filter(c => isGmail(c.email));
    const skipped = contacts.filter(c => !isGmail(c.email));

    const results = await Promise.all(
      emailable.map(c => sendSOSEmail({ to: c.email, patientName: user.name, location }))
    );

    const sentTo = emailable
      .filter((_, i) => results[i]?.success)
      .map(c => ({ name: c.name, relationship: c.relationship }));
    const failedTo = emailable
      .filter((_, i) => !results[i]?.success)
      .map(c => ({ name: c.name, relationship: c.relationship }));

    try {
      getIO().to(user._id.toString()).emit('sos-alert', {
        patientName: user.name,
        location: location || null,
        message: message || 'Emergency SOS triggered',
        time: new Date().toISOString(),
      });
    } catch (_) {
      // Socket layer optional — SOS emails are the source of truth.
    }

    logAudit({
      userId: user._id,
      action: 'EMERGENCY_TRIGGER',
      resource: '/api/emergency/trigger',
      details: {
        location: location || null,
        message: message || 'Emergency SOS triggered',
        contactsNotified: sentTo.length,
        contactsSkipped: skipped.length,
      },
      req,
    });

    res.json({
      message: sentTo.length > 0
        ? 'Emergency SOS triggered — emergency contacts notified by email'
        : 'Emergency SOS triggered, but no contacts could be emailed (add a Gmail address to your contacts)',
      contactsNotified: sentTo.length,
      contacts: sentTo,
      failedContacts: failedTo,
      skippedContacts: skipped.map(c => ({ name: c.name, relationship: c.relationship })),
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
