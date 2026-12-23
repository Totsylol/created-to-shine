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
      text: "Name: " + name + "\nEmail: " + email + "\n\n" + message,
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
