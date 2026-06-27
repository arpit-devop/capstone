import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

console.log("Testing Gmail transporter for:", process.env.SMTP_USER);

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Transporter verification failed:");
    console.error(error);
  } else {
    console.log("✅ Server is ready to take our messages");
    
    transporter.sendMail({
      from: `"Medipot Test" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_USER, // Send to self
      subject: "🧪 SMTP Test",
      text: "If you are reading this, your SMTP settings are correct!",
    }, (err, info) => {
      if (err) {
        console.error("❌ Failed to send test email:");
        console.error(err);
      } else {
        console.log("✅ Test email sent successfully!");
        console.log("Message ID:", info.messageId);
      }
      process.exit();
    });
  }
});
