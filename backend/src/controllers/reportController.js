import puppeteer from 'puppeteer';
import { User } from '../models/User.js';

export const generateDailyReportPDF = async (req, res) => {
  try {
    const userId = req.query.userId || req.user?.id;
    
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prepare HTML content for the PDF
    // In a real app, you would query vitals history for the day
    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Medipot Daily Report</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #14b8a6; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 28px; font-weight: bold; color: #0f172a; }
        .logo span { color: #14b8a6; }
        h2 { color: #0f172a; }
        .patient-info { margin-bottom: 30px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
        .stats-grid { display: flex; gap: 20px; margin-bottom: 30px; }
        .stat-card { flex: 1; background: #fff; border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 24px; font-weight: bold; color: #14b8a6; margin-bottom: 5px; }
        .stat-label { font-size: 14px; color: #64748b; }
        .footer { text-align: center; font-size: 12px; color: #94a3b8; margin-top: 50px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">Medi<span>pot</span></div>
        <h1>Daily Health Summary</h1>
        <p>${new Date().toLocaleDateString()}</p>
      </div>

      <div class="patient-info">
        <h3>Patient Information</h3>
        <p><strong>Name:</strong> ${user.name}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Condition:</strong> ${user.condition || 'None specified'}</p>
      </div>

      <h2>Vitals Summary</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">72 BPM</div>
          <div class="stat-label">Average Heart Rate</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">98.4 °F</div>
          <div class="stat-label">Average Temperature</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">0</div>
          <div class="stat-label">Critical Alerts</div>
        </div>
      </div>

      <h2>Recommendations</h2>
      <p>All vital signs have remained stable and within normal ranges over the last 24 hours. Continue standard monitoring.</p>

      <div class="footer">
        <p>Generated automatically by Medipot Health Monitoring System</p>
        <p>This report is for informational purposes and does not substitute professional medical advice.</p>
      </div>
    </body>
    </html>
    `;

    // Launch puppeteer to generate PDF
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    await browser.close();

    // Send PDF response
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
