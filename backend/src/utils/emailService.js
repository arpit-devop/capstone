import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // Gmail App Password
      },
    });
    
    // Verify connection lazily
    transporter.verify().then(() => {
      console.log("📧 Gmail service ready");
    }).catch((err) => {
      console.warn("⚠️  Gmail service not configured:", err.message);
    });
  }
  return transporter;
}

// Base HTML template
function baseTemplate(content, title) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f0fdfa; }
    .container { max-width: 600px; margin: 0 auto; padding: 32px 24px; }
    .card { background: #ffffff; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0; box-shadow: 0 4px 24px rgba(0,0,0,0.04); }
    .logo { font-size: 24px; font-weight: 800; color: #0f172a; text-align: center; margin-bottom: 24px; }
    .logo span { color: #14b8a6; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .badge-critical { background: #fef2f2; color: #ef4444; border: 1px solid #fecaca; }
    .badge-warning { background: #fffbeb; color: #f59e0b; border: 1px solid #fde68a; }
    .badge-normal { background: #f0fdf4; color: #22c55e; border: 1px solid #bbf7d0; }
    .badge-info { background: #ecfeff; color: #06b6d4; border: 1px solid #a5f3fc; }
    .metric { display: flex; align-items: center; gap: 12px; padding: 16px; background: #f8fafc; border-radius: 12px; margin: 12px 0; border: 1px solid #e2e8f0; }
    .metric-value { font-size: 28px; font-weight: 700; color: #0f172a; }
    .metric-label { font-size: 12px; color: #64748b; }
    .metric-unit { font-size: 14px; color: #94a3b8; font-weight: 500; }
    .divider { height: 1px; background: #e2e8f0; margin: 24px 0; }
    .footer { text-align: center; font-size: 12px; color: #94a3b8; margin-top: 24px; }
    .footer a { color: #14b8a6; text-decoration: none; }
    .btn { display: inline-block; padding: 12px 28px; background: linear-gradient(135deg, #0d9488, #14b8a6); color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 600; font-size: 14px; }
    .btn-danger { background: linear-gradient(135deg, #ef4444, #f87171); }
    h2 { color: #0f172a; font-size: 20px; font-weight: 700; margin: 0 0 8px 0; }
    p { color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 12px 0; }
    .timestamp { font-size: 11px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="logo">Medi<span>pot</span></div>
      ${content}
    </div>
    <div class="footer">
      <p>This is an automated notification from Medipot Health Monitoring System.</p>
      <p><a href="#">Manage notification preferences</a> · <a href="#">Unsubscribe</a></p>
      <p style="margin-top: 8px;">© ${new Date().getFullYear()} Medipot. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;
}

// Send health alert email
export async function sendHealthAlertEmail({ to, patientName, alertType, title, message, vitals }) {
  const badgeClass = alertType === "critical" ? "badge-critical" : alertType === "warning" ? "badge-warning" : "badge-normal";

  const vitalsHtml = vitals ? `
    <div style="display: flex; gap: 12px; margin: 16px 0;">
      ${vitals.heartRate ? `
        <div class="metric" style="flex: 1;">
          <div>
            <div class="metric-value">${vitals.heartRate}</div>
            <div class="metric-label">Heart Rate</div>
          </div>
          <div class="metric-unit">BPM</div>
        </div>
      ` : ""}
      ${vitals.temperature ? `
        <div class="metric" style="flex: 1;">
          <div>
            <div class="metric-value">${vitals.temperature}</div>
            <div class="metric-label">Temperature</div>
          </div>
          <div class="metric-unit">°F</div>
        </div>
      ` : ""}
    </div>
  ` : "";

  const html = baseTemplate(`
    <div style="text-align: center; margin-bottom: 20px;">
      <span class="badge ${badgeClass}">${alertType} Alert</span>
    </div>
    <h2 style="text-align: center;">${title}</h2>
    <p style="text-align: center;">${message}</p>
    ${vitalsHtml}
    <div class="divider"></div>
    <p style="font-size: 13px;">
      <strong>Patient:</strong> ${patientName || "Unknown"}<br>
      <strong>Time:</strong> ${new Date().toLocaleString()}<br>
      <strong>Action Required:</strong> ${alertType === "critical" ? "Immediate attention needed" : "Continue monitoring"}
    </p>
    <div style="text-align: center; margin-top: 24px;">
      <a href="#" class="btn ${alertType === 'critical' ? 'btn-danger' : ''}">View Dashboard</a>
    </div>
  `, `Medipot - ${title}`);

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot Alerts" <${process.env.SMTP_USER || "alerts@medipot.health"}>`,
      to,
      subject: `${alertType === "critical" ? "🚨" : "⚠️"} Medipot Alert: ${title}`,
      html,
    });
    console.log(`📧 Alert email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send alert email:", err.message);
    return { success: false, error: err.message };
  }
}

// Send SOS emergency email
export async function sendSOSEmail({ to, patientName, location }) {
  const html = baseTemplate(`
    <div style="text-align: center; margin-bottom: 20px;">
      <span class="badge badge-critical" style="font-size: 14px; padding: 8px 20px;">🚨 SOS EMERGENCY</span>
    </div>
    <h2 style="text-align: center; color: #ef4444;">Emergency Alert Activated</h2>
    <p style="text-align: center; font-size: 16px;">
      <strong>${patientName || "A patient"}</strong> has activated the emergency SOS button on their Medipot device.
    </p>
    <div class="divider"></div>
    <div class="metric" style="border-color: #fecaca; background: #fef2f2;">
      <div>
        <div class="metric-label" style="color: #ef4444; font-weight: 600;">IMMEDIATE ACTION REQUIRED</div>
        <div style="font-size: 13px; color: #475569; margin-top: 4px;">
          Please contact the patient immediately or call emergency services.
        </div>
      </div>
    </div>
    <p style="font-size: 13px;">
      <strong>Patient:</strong> ${patientName || "Unknown"}<br>
      <strong>Time:</strong> ${new Date().toLocaleString()}<br>
      ${location ? `<strong>Location:</strong> ${location}<br>` : ""}
    </p>
    <div style="text-align: center; margin-top: 24px;">
      <a href="#" class="btn btn-danger" style="font-size: 16px; padding: 16px 40px;">View Emergency Details</a>
    </div>
  `, "Medipot - EMERGENCY SOS");

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot EMERGENCY" <${process.env.SMTP_USER || "alerts@medipot.health"}>`,
      to,
      subject: `🚨 EMERGENCY SOS from ${patientName || "Patient"} - Medipot`,
      html,
      priority: "high",
    });
    console.log(`🚨 SOS email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send SOS email:", err.message);
    return { success: false, error: err.message };
  }
}

// Send health report email — used for both quick digests and the personal
// 2-week report; `periodLabel`/`periodRange` describe the window covered.
export async function sendDailyReportEmail({ to, patientName, stats, periodLabel = "Today", periodRange }) {
  const noData = !stats?.readingCount;

  const html = baseTemplate(`
    <div style="text-align: center; margin-bottom: 20px;">
      <span class="badge badge-info">Personal Health Report</span>
    </div>
    <h2 style="text-align: center;">${periodLabel} Summary for ${patientName || "Patient"}</h2>
    <p style="text-align: center;">
      ${noData
        ? "No vitals were recorded during this period."
        : `Based on ${stats.readingCount} reading${stats.readingCount === 1 ? "" : "s"} from your Medipot device.`}
      ${periodRange ? `<br><span style="font-size: 12px; color: #94a3b8;">${periodRange}</span>` : ""}
    </p>
    <div style="margin: 20px 0;">
      <div class="metric">
        <div style="flex: 1;">
          <div class="metric-label">Average Heart Rate${stats?.minHeartRate != null ? ` (range ${stats.minHeartRate}–${stats.maxHeartRate})` : ""}</div>
          <div class="metric-value" style="font-size: 22px;">${stats?.avgHeartRate ?? "—"} <span class="metric-unit">BPM</span></div>
        </div>
      </div>
      <div class="metric">
        <div style="flex: 1;">
          <div class="metric-label">Average Temperature${stats?.minTemperature != null ? ` (range ${stats.minTemperature}–${stats.maxTemperature})` : ""}</div>
          <div class="metric-value" style="font-size: 22px;">${stats?.avgTemperature ?? "—"} <span class="metric-unit">°F</span></div>
        </div>
      </div>
      <div class="metric">
        <div style="flex: 1;">
          <div class="metric-label">Total Alerts${stats?.criticalAlerts != null ? ` (${stats.criticalAlerts} critical, ${stats.warningAlerts} warning)` : ""}</div>
          <div class="metric-value" style="font-size: 22px;">${stats?.alertCount ?? "0"}</div>
        </div>
      </div>
    </div>
    <div style="text-align: center; margin-top: 24px;">
      <a href="#" class="btn">Open Medipot</a>
    </div>
  `, `Medipot - ${periodLabel} Report`);

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot Reports" <${process.env.SMTP_USER || "reports@medipot.health"}>`,
      to,
      subject: `📊 ${periodLabel} Health Report — ${new Date().toLocaleDateString()}`,
      html,
    });
    console.log(`📊 Report email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send report email:", err.message);
    return { success: false, error: err.message };
  }
}

// Send welcome email
export async function sendWelcomeEmail({ to, name, role }) {
  const html = baseTemplate(`
    <h2 style="text-align: center;">Welcome to Medipot! 🎉</h2>
    <p style="text-align: center; font-size: 16px;">
      Hi <strong>${name || "there"}</strong>, your ${role || "patient"} account has been created successfully.
    </p>
    <div class="divider"></div>
    <p>Here's what you can do with Medipot:</p>
    <div style="margin: 16px 0;">
      ${role === "family" ? `
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">👁 Remote Monitoring</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">View your loved one's vitals in real-time</div></div></div>
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">🔔 Smart Notifications</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">Get email alerts for abnormal readings</div></div></div>
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">📊 Health Reports</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">Receive daily and weekly summaries</div></div></div>
      ` : `
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">❤️ Real-time Monitoring</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">Track heart rate & temperature 24/7</div></div></div>
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">🚨 SOS Emergency</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">One-tap emergency alert to contacts</div></div></div>
        <div class="metric"><div><div class="metric-label" style="font-weight: 600; color: #0f172a;">📈 Smart Analytics</div><div style="font-size: 12px; color: #64748b; margin-top: 4px;">AI-powered health trend analysis</div></div></div>
      `}
    </div>
    <div style="text-align: center; margin-top: 24px;">
      <a href="#" class="btn">Go to Dashboard</a>
    </div>
  `, "Welcome to Medipot");

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot" <${process.env.SMTP_USER || "hello@medipot.health"}>`,
      to,
      subject: `Welcome to Medipot, ${name || "there"}! 🏥`,
      html,
    });
    console.log(`🎉 Welcome email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send welcome email:", err.message);
    return { success: false, error: err.message };
  }
}

// Generic notification email
export async function sendNotificationEmail({ to, subject, title, message, actionUrl, actionLabel }) {
  const html = baseTemplate(`
    <h2 style="text-align: center;">${title}</h2>
    <p style="text-align: center;">${message}</p>
    ${actionUrl ? `
      <div style="text-align: center; margin-top: 24px;">
        <a href="${actionUrl}" class="btn">${actionLabel || "View Details"}</a>
      </div>
    ` : ""}
  `, `Medipot - ${title}`);

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot" <${process.env.SMTP_USER || "notifications@medipot.health"}>`,
      to,
      subject: subject || title,
      html,
    });
    return { success: true, messageId: info.messageId };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Send OTP verification email
export async function sendOtpEmail({ to, name, otp, purpose }) {
  const isReset = purpose === 'reset';
  const title = isReset ? 'Password Reset Code' : 'Verify Your Email';
  const subtitle = isReset
    ? 'Use the code below to reset your password'
    : 'Use the code below to verify your Medipot account';
  const badgeClass = isReset ? 'badge-critical' : 'badge-info';
  const badgeLabel = isReset ? '🔑 Password Reset' : '✉️ Email Verification';

  const otpDigits = otp.split('').map(d => `
    <div style="display: inline-block; width: 48px; height: 56px; line-height: 56px; text-align: center;
                font-size: 28px; font-weight: 800; color: #0f172a; background: #f0fdfa;
                border: 2px solid #14b8a6; border-radius: 12px; margin: 0 4px;">
      ${d}
    </div>
  `).join('');

  const html = baseTemplate(`
    <div style="text-align: center; margin-bottom: 20px;">
      <span class="badge ${badgeClass}">${badgeLabel}</span>
    </div>
    <h2 style="text-align: center;">${title}</h2>
    <p style="text-align: center;">
      Hi <strong>${name || 'there'}</strong>, ${subtitle}.
    </p>
    <div style="text-align: center; margin: 28px 0;">
      ${otpDigits}
    </div>
    <div class="metric" style="border-color: #fde68a; background: #fffbeb;">
      <div>
        <div class="metric-label" style="color: #f59e0b; font-weight: 600;">⏰ Expires in 10 minutes</div>
        <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
          If you didn't request this code, please ignore this email.
        </div>
      </div>
    </div>
    <div class="divider"></div>
    <p style="font-size: 12px; color: #94a3b8; text-align: center;">
      For your security, never share this code with anyone.<br>
      Medipot team will never ask for your OTP.
    </p>
  `, `Medipot - ${title}`);

  try {
    const info = await getTransporter().sendMail({
      from: `"Medipot Security" <${process.env.SMTP_USER || "security@medipot.health"}>`,
      to,
      subject: `${isReset ? '🔑' : '✉️'} ${title} — ${otp}`,
      html,
    });
    console.log(`🔐 OTP email (${purpose}) sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("Failed to send OTP email:", err.message);
    return { success: false, error: err.message };
  }
}

