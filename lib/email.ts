import nodemailer from "nodemailer";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function appUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  return "http://localhost:3000";
}

interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: { user: string; pass: string };
}

function smtpConfig(): SmtpConfig | null {
  const user = process.env.SMTP_USER || process.env.GMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE === "true"
    : port === 465;

  return {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure,
    // App passwords are often shown with spaces; strip them before auth.
    auth: { user, pass: pass.replace(/\s+/g, "") },
  };
}

export function emailProvider(): "resend" | "smtp" | null {
  if (process.env.RESEND_API_KEY) return "resend";
  if (smtpConfig()) return "smtp";
  return null;
}

export function isEmailConfigured() {
  return emailProvider() !== null;
}

interface ResetEmailArgs {
  to: string;
  name: string;
  resetUrl: string;
  expiresMinutes: number;
}

function resetEmailHtml({ name, resetUrl, expiresMinutes }: Omit<ResetEmailArgs, "to">) {
  const safeName = name.replace(/[<>&"']/g, (character) => {
    const map: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[character] ?? character;
  });

  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#fbfaf6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbfaf6;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e9e3f3;border-radius:24px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 0;">
                <div style="font-size:20px;font-weight:800;letter-spacing:-0.03em;color:#191423;">
                  dayflow<span style="color:#7c5cff;">.</span>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 8px;">
                <h1 style="margin:0;font-size:26px;line-height:1.2;letter-spacing:-0.03em;color:#191423;">
                  Reset your password
                </h1>
                <p style="margin:12px 0 0;font-size:15px;line-height:1.65;color:#4b4459;">
                  Hi ${safeName}, we got a request to reset the password for your Dayflow account.
                  Choose a new one below — the link is valid for ${expiresMinutes} minutes.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 8px;">
                <a href="${resetUrl}" style="display:inline-block;padding:14px 22px;border-radius:14px;background:#7c5cff;background-image:linear-gradient(135deg,#7c5cff,#6344f5);color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;">
                  Choose a new password
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;">
                <p style="margin:0 0 8px;font-size:12px;line-height:1.6;color:#726b82;">
                  If the button doesn't work, copy this link into your browser:
                </p>
                <p style="margin:0;font-size:12px;line-height:1.6;word-break:break-all;color:#7c5cff;">
                  ${resetUrl}
                </p>
                <p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #efeaf8;font-size:12px;line-height:1.6;color:#8b839c;">
                  Didn't request this? You can safely ignore this email — your password stays the same.
                </p>
              </td>
            </tr>
          </table>
          <p style="margin:16px 0 0;font-size:11px;color:#9a92aa;">
            Dayflow · Make momentum visible.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function resetEmailText({ name, resetUrl, expiresMinutes }: Omit<ResetEmailArgs, "to">) {
  return [
    `Hi ${name},`,
    "",
    "We got a request to reset the password for your Dayflow account.",
    `Choose a new password here (valid for ${expiresMinutes} minutes):`,
    resetUrl,
    "",
    "Didn't request this? You can ignore this email — your password stays the same.",
  ].join("\n");
}

export async function sendPasswordResetEmail({ to, name, resetUrl, expiresMinutes }: ResetEmailArgs) {
  const subject = "Reset your Dayflow password";
  const html = resetEmailHtml({ name, resetUrl, expiresMinutes });
  const text = resetEmailText({ name, resetUrl, expiresMinutes });

  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey) {
    const from = process.env.EMAIL_FROM || "Dayflow <onboarding@resend.dev>";

    try {
      const response = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: [to], subject, html, text }),
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        console.error("[dayflow] Password reset email failed:", response.status, detail.slice(0, 400));
        return { sent: false as const, reason: "provider_error" as const };
      }

      return { sent: true as const, reason: null };
    } catch (error) {
      console.error("[dayflow] Password reset email failed:", error);
      return { sent: false as const, reason: "network_error" as const };
    }
  }

  const smtp = smtpConfig();
  if (!smtp) {
    return { sent: false as const, reason: "not_configured" as const };
  }

  try {
    const transporter = nodemailer.createTransport({
      ...smtp,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    const from = process.env.EMAIL_FROM || smtp.auth.user;
    const info = await transporter.sendMail({ from, to, subject, html, text });
    console.log("[dayflow] Password reset email sent:", info.messageId);
    return { sent: true as const, reason: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[dayflow] Password reset email failed:", message);
    return { sent: false as const, reason: "provider_error" as const };
  }
}
