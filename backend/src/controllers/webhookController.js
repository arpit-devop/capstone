import { Alert } from '../models/Alert.js';
import { getIO } from '../config/socket.js';

/**
 * POST /api/webhooks/vitals-alert
 * 
 * Called by AWS Lambda when a critical vital reading is detected.
 * Creates an alert in MongoDB and broadcasts via WebSocket.
 * 
 * Protected by API key (not JWT — Lambda doesn't have user tokens).
 */
export const handleVitalsAlert = async (req, res) => {
  try {
    // ─── Verify API Key ───
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== process.env.WEBHOOK_API_KEY) {
      return res.status(401).json({ error: 'Invalid API key' });
    }

    const { userId, type, title, message, vital, timestamp } = req.body;

    if (!userId || !title || !message) {
      return res.status(400).json({ error: 'userId, title, and message are required' });
    }

    // ─── Create Alert in MongoDB ───
    const alert = new Alert({
      userId,
      type: type || 'critical',
      title,
      message,
      status: 'active',
      timestamp: timestamp || Date.now(),
    });
    await alert.save();

    console.log(`🚨 Webhook: Critical alert created for user ${userId}`);
    console.log(`   ${title}`);

    // ─── Broadcast via WebSocket ───
    try {
      const io = getIO();
      
      // Send the vital update to the patient's room
      if (vital) {
        io.to(userId.toString()).emit('vital-update', vital);
      }
      
      // Send the alert notification
      io.to(userId.toString()).emit('vital-alert', {
        alert: alert.toJSON(),
        vital,
      });

      console.log(`📡 WebSocket: Broadcasted alert to room ${userId}`);
    } catch (socketError) {
      // Don't fail the webhook if WebSocket is unavailable
      console.error('⚠️ WebSocket broadcast failed:', socketError.message);
    }

    res.status(201).json({
      success: true,
      alertId: alert._id,
      message: 'Alert created and broadcast',
    });

  } catch (error) {
    console.error('❌ Webhook error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};
