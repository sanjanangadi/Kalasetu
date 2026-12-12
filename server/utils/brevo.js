// Brevo transactional email over HTTPS (no SMTP).
async function sendEmail({ to, subject, html, replyTo }) {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === 'production') throw new Error('Email service is not configured');
    console.log(`[DEV EMAIL] to=${to} | ${subject}\n${html.replace(/<[^>]+>/g, ' ')}`);
    return;
  }
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: process.env.BREVO_SENDER_EMAIL, name: process.env.BREVO_SENDER_NAME || 'KalaSetu' },
      to: [{ email: to }], subject, htmlContent: html, ...(replyTo ? { replyTo: { email: replyTo } } : {})
    })
  });
  if (!r.ok) throw new Error('Email provider error ' + r.status);
}
const wrap = body => `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#1E0538;color:#FAF8F5;border:1px solid #D4AF37;border-radius:12px"><h2 style="color:#D4AF37;margin-top:0">KalaSetu</h2>${body}</div>`;
exports.sendEmail = sendEmail;
exports.wrap = wrap;
exports.sendOtpEmail = (to, code) => sendEmail({
  to, subject: 'Your KalaSetu code',
  html: wrap(`<p>Your sign-in code is</p><p style="font-size:34px;letter-spacing:8px;color:#D4AF37;font-weight:bold">${code}</p><p>It works for 5 minutes. Do not share it with anyone.</p>`)
});
