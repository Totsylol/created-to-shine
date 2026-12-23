import nodemailer from "nodemailer";


const inbox = "createdtoshineministries@gmail.com";
const limitWindow = 10 * 60 * 1000;
const recent = new Map<string, { count: number; expires: number }>();
const maxRequests = 4;
const maxTracked = 2000;

function response(message: string, status: number) {
  return Response.json({ message }, { status });
}

// Basic per-instance abuse protection; serverless instances do not share counters.
function rateLimited(request: Request) {
  const now = Date.now();
  for (const [ip, record] of recent) {
    if (record.expires <= now) recent.delete(ip);
  }
  const ip = (
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for") ??
    "unknown"
  ).split(",")[0].trim().slice(0, 128);
  const entry = recent.get(ip);
  if (entry && entry.count >= maxRequests) return true;
  if (!entry && recent.size >= maxTracked) return true;
  recent.set(ip, entry ? { ...entry, count: entry.count + 1 } : {
    count: 1, expires: now + limitWindow,
  });
  return false;
}

// Escape every visitor-supplied field before inserting it in the email template.
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

function contactEmail(name: string, email: string, message: string) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br />");
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New website message</title></head>
<body style="margin:0;padding:0;background-color:#f6f1e9;color:#323d65;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f6f1e9;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border:1px solid #e4dccd;border-radius:12px;overflow:hidden;">
        <tr><td height="6" style="background-color:#ca973c;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr><td style="padding:28px 30px;background-color:#323d65;color:#f6f1e9;">
          <p style="margin:0 0 4px;font-size:22px;line-height:1.3;font-family:Georgia,serif;font-weight:bold;color:#f6f1e9;">Created To Shine</p>
          <p style="margin:0;font-size:12px;line-height:1.4;letter-spacing:2px;font-weight:bold;color:#e1bc78;">MINISTRIES</p>
        </td></tr>
        <tr><td style="padding:30px 30px 14px;">
          <h1 style="margin:0 0 10px;font-size:25px;line-height:1.3;font-family:Georgia,serif;color:#323d65;">New website message</h1>
          <p style="margin:0;font-size:15px;line-height:1.6;color:#525b72;">Someone contacted the ministry through the website.</p>
        </td></tr>
        <tr><td style="padding:10px 30px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f6f1e9;border:1px solid #e4dccd;border-radius:8px;">
            <tr><td style="padding:16px 18px 13px;">
              <p style="margin:0 0 5px;font-size:11px;letter-spacing:1px;font-weight:bold;color:#525b72;">FROM</p>
              <p style="margin:0;font-size:16px;line-height:1.5;font-weight:bold;color:#323d65;overflow-wrap:anywhere;word-break:break-word;">${safeName}</p>
            </td></tr>
            <tr><td style="padding:0 18px 16px;">
              <p style="margin:0 0 5px;font-size:11px;letter-spacing:1px;font-weight:bold;color:#525b72;">EMAIL ADDRESS</p>
              <p style="margin:0;font-size:15px;line-height:1.5;color:#323d65;overflow-wrap:anywhere;word-break:break-word;">${safeEmail}</p>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:26px 30px 0;">
          <h2 style="margin:0 0 12px;font-size:17px;line-height:1.4;color:#323d65;">Message</h2>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:17px 18px;background-color:#fbf9f5;border-left:4px solid #ca973c;border-radius:4px;font-size:15px;line-height:1.7;color:#242c49;overflow-wrap:anywhere;word-break:break-word;">${safeMessage}</td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:26px 30px 30px;">
          <p style="margin:0;font-size:14px;line-height:1.6;color:#525b72;"><strong style="color:#323d65;">To respond:</strong> Click Reply in your email app. Your response will go directly to the person who submitted this message.</p>
        </td></tr>
        <tr><td style="padding:18px 30px;background-color:#f6f1e9;border-top:1px solid #e4dccd;">
          <p style="margin:0;font-size:12px;line-height:1.6;color:#525b72;">Sent via the contact form at <a href="https://createdtoshineministries.org/contact" style="color:#323d65;text-decoration:underline;">createdtoshineministries.org</a>.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: { user: inbox, pass: process.env.GMAIL_APP_PASSWORD },
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 12000,
});

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (!origin || !["https://" + host, "http://" + host].includes(origin)) {
    return response("Please submit the form from our website.", 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return response("Invalid submission format.", 415);
  }
  if (Number(request.headers.get("content-length") || 0) > 24000) {
    return response("Your message is too long.", 413);
  }

  let data: unknown;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > 24000) {
      return response("Your message is too long.", 413);
    }
    data = JSON.parse(body);
  } catch {
    return response("Please check the form and try again.", 400);
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return response("Please check the form and try again.", 400);
  }
  const fields = data as Record<string, unknown>;
  if (typeof fields.website === "string" && fields.website.trim()) {
    return response("Unable to submit this message.", 400);
  }
  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const message = typeof fields.message === "string" ? fields.message.trim() : "";
  if (!name || name.length > 100 || !email || email.length > 254 ||
      !/^[^\s@,;<>\r\n]+@[^\s@,;<>\r\n]+\.[^\s@,;<>\r\n]+$/.test(email) ||
      !message || message.length > 5000) {
    return response("Please enter a valid name, email address and message.", 400);
  }

  if (!process.env.GMAIL_APP_PASSWORD) {
    return response("Direct messaging is temporarily unavailable. Please email us instead.", 503);
  }
  if (rateLimited(request)) {
    return response("Too many messages. Please wait a few minutes or email us instead.", 429);
  }

  try {
    const result = await transporter.sendMail({
      from: { name: "Created To Shine Website", address: inbox },
      to: { address: inbox, name: "Created To Shine Ministries" },
      replyTo: { address: email, name },
      subject: "New website contact message",
      text: `CREATED TO SHINE MINISTRIES\nNew website message\n\nFrom: ${name}\nEmail: ${email}\n\nMESSAGE\n${message}\n\nTo respond, click Reply in your email app.\nSent via createdtoshineministries.org/contact.`,
      html: contactEmail(name, email, message),
    });
    if (!result.accepted.length) {
      return response("Unable to send your message. Please try again or email us.", 502);
    }
    return response("Thank you! Your message was sent.", 200);
  } catch {
    // Never log contact message contents or mail credentials.
    console.error("Contact form: Gmail delivery failed.");
    return response("Unable to send your message. Please try again or email us.", 502);
  }
}
