import puppeteer from 'puppeteer';
import { User } from '../models/User.js';
import { computeBiweeklySummary } from '../utils/reportStats.js';
import { sendDailyReportEmail } from '../utils/emailService.js';
import { logAudit } from '../middleware/auditLogger.js';

const dateFmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/**
 * GET /api/reports/biweekly
 * Generates a PDF summarizing the user's real vitals + alerts from the
 * last 14 days (pulled from MongoDB — no hardcoded numbers).
 */
export const generateBiweeklyReportPDF = async (req, res) => {
  try {
    const userId = req.query.userId || req.user?.id;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const stats = await computeBiweeklySummary(userId);
    const periodRange = `${dateFmt(stats.periodStart)} – ${dateFmt(stats.periodEnd)}`;

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Medipot 2-Week Health Report</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #14b8a6; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 28px; font-weight: bold; color: #0f172a; }
        .logo span { color: #14b8a6; }
        h2 { color: #0f172a; }
        .patient-info { margin-bottom: 30px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .stats-grid { display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap; }
        .stat-card { flex: 1; min-width: 140px; background: #fff; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 24px; font-weight: bold; color: #14b8a6; margin-bottom: 5px; }
        .stat-label { font-size: 14px; color: #64748b; }
        .footer { text-align: center; font-size: 12px; color: #94a3b8; margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Medi<span>pot</span></div>
        <h1>2-Week Health Summary</h1>
        <p>${periodRange}</p>
      </div>

      <div class="patient-info">
        <h3>Patient Information</h3>
        <p><strong>Name:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Condition:</strong> ${user.condition || 'None specified'}</p>
      </div>

      <h2>Vitals Summary (${stats.readingCount} reading${stats.readingCount === 1 ? '' : 's'})</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">${stats.avgHeartRate ?? '—'} BPM</div>
          <div class="stat-label">Average Heart Rate${stats.minHeartRate != null ? ` (${stats.minHeartRate}–${stats.maxHeartRate})` : ''}</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.avgTemperature ?? '—'} °F</div>
          <div class="stat-label">Average Temperature${stats.minTemperature != null ? ` (${stats.minTemperature}–${stats.maxTemperature})` : ''}</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.criticalAlerts}</div>
          <div class="stat-label">Critical Alerts</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${stats.warningAlerts}</div>
          <div class="stat-label">Warning Alerts</div>
        </div>
      </div>

      <h2>Recommendations</h2>
      <p>${stats.readingCount === 0
        ? 'No vitals were recorded during this period. Make sure your device is connected and syncing regularly.'
        : stats.criticalAlerts > 0
          ? 'One or more critical alerts were recorded in this period. Please review your alert history and consult your healthcare provider if symptoms persist.'
          : 'All vital signs have remained stable and within normal ranges over the last 2 weeks. Continue standard monitoring.'}</p>

      <div class="footer">
        <p>Generated automatically by Medipot Health Monitoring System</p>
        <p>This report is for informational purposes and does not substitute professional medical advice.</p>
      </div>
    </body>
    </html>
    `;

    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    await browser.close();

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="medipot-report-' + new Date().toISOString().split('T')[0] + '.pdf"',
      'Content-Length': pdfBuffer.length
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF Generation Error:', error);
    res.status(500).json({ error: 'Failed to generate PDF report', details: error.message });
  }
};

/**
 * POST /api/reports/email
 * Emails the authenticated user their own real 2-week personal health
 * report (computed from their actual Vital + Alert history).
 */
export const emailBiweeklyReport = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.email.toLowerCase().endsWith('@gmail.com')) {
      return res.status(400).json({ error: 'Email reports are currently only supported for @gmail.com accounts' });
    }

    const stats = await computeBiweeklySummary(user._id);
    const periodRange = `${dateFmt(stats.periodStart)} – ${dateFmt(stats.periodEnd)}`;

    const result = await sendDailyReportEmail({
      to: user.email,
      patientName: user.name,
      stats,
      periodLabel: '2-Week',
      periodRange,
    });

    logAudit({
      userId: user._id,
      action: 'REPORT_EMAIL_SENT',
      resource: '/api/reports/email',
      details: { readingCount: stats.readingCount, alertCount: stats.alertCount, success: result.success },
      req,
    });

    if (result.success) {
      res.json({ message: 'Your 2-week health report has been emailed to you', stats, ...result });
    } else {
      res.status(500).json({ error: 'Failed to send report email', ...result });
    }
  } catch (error) {
    console.error('Report Email Error:', error);
    res.status(500).json({ error: 'Failed to email report', details: error.message });
  }
};
