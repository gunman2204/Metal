import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      (process.env.SMTP_FROM || process.env.SMTP_USER)
  );
}

export async function sendFacultyOtpEmail(
  recipientEmail: string,
  code: string,
  facultyName?: string
): Promise<{ sent: boolean; devCode?: string }> {
  if (!isSmtpConfigured()) {
    // Allow seamless local development when SMTP env vars are absent.
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `[DEV OTP] Faculty login code for ${recipientEmail}: ${code}`
      );
      return { sent: true, devCode: code };
    }
    throw new Error(
      "SMTP relay is not configured on the server (set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM)."
    );
  }

  const host = process.env.SMTP_HOST!;
  const port = Number(process.env.SMTP_PORT || "587");
  const secure =
    process.env.SMTP_SECURE === "true" || port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(process.env.SMTP_USER && process.env.SMTP_PASS
      ? {
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        }
      : {}),
    tls: {
      rejectUnauthorized: process.env.SMTP_TLS_REJECT_UNAUTHORIZED !== "false",
    },
  });

  const from =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    "mme-portal@metal.iitkgp.ac.in";

  const greeting = facultyName ? `Dear ${facultyName},` : "Dear Faculty Member,";

  await transporter.sendMail({
    from,
    to: recipientEmail,
    subject: `IIT KGP MME Portal Sign-In Code: ${code}`,
    text: `${greeting}\n\nYour one-time verification code for the Department of Metallurgical & Materials Engineering Faculty Portal is:\n\n${code}\n\nThis code expires in 10 minutes. If you did not request this login, please ignore this email.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0;">
        <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #b45309; font-weight: 700; margin: 0 0 8px;">
          IIT Kharagpur · Metallurgical & Materials Engineering
        </p>
        <h2 style="font-size: 20px; color: #0f172a; margin: 0 0 16px;">Faculty Portal Verification Code</h2>
        <p style="font-size: 14px; color: #334155; line-height: 1.6;">${greeting}</p>
        <p style="font-size: 14px; color: #334155; line-height: 1.6;">Use the following one-time verification code to sign in to your faculty portal:</p>
        <div style="margin: 20px 0; padding: 16px; background: #f8fafc; border: 1px solid #cbd5e1; text-align: center; font-size: 28px; letter-spacing: 0.35em; font-weight: 700; color: #0f172a; font-family: monospace;">
          ${code}
        </div>
        <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
          This code expires in <strong>10 minutes</strong>. If you did not initiate this request, you can safely ignore this message.
        </p>
      </div>
    `,
  });

  return { sent: true };
}
