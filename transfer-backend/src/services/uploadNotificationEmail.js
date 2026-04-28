import nodemailer from "nodemailer";

let transporterPromise;

function getBooleanEnv(value, defaultValue = false) {
  if (value === undefined) {
    return defaultValue;
  }

  return String(value).trim().toLowerCase() === "true";
}

function getTlsOptions() {
  if (getBooleanEnv(process.env.SMTP_ALLOW_INVALID_CERT, false)) {
    return {
      rejectUnauthorized: false,
    };
  }

  return undefined;
}

function parseRecipients(value) {
  if (!value) {
    return [];
  }

  return String(value)
    .split(",")
    .map((recipient) => recipient.trim())
    .filter(Boolean);
}

function formatFileSize(size) {
  if (!Number.isFinite(size) || size <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(size) / Math.log(1024)),
    units.length - 1
  );
  const value = size / 1024 ** unitIndex;

  return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return character;
    }
  });
}

function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = Promise.resolve(
      nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: getBooleanEnv(process.env.SMTP_SECURE, false),
        tls: getTlsOptions(),
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    );
  }

  return transporterPromise;
}

export function isUploadNotificationEnabled() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.UPLOAD_NOTIFY_TO
  );
}

export async function sendUploadNotificationEmail({
  code,
  originalName,
  fileSize,
  expiresAt,
  expiresIn,
  downloadUrl,
}) {
  const recipients = parseRecipients(process.env.UPLOAD_NOTIFY_TO);

  if (!recipients.length) {
    return false;
  }

  const transporter = await getTransporter();
  const fromAddress =
    process.env.UPLOAD_NOTIFY_FROM || process.env.SMTP_USER;
  const expiryDate = new Date(expiresAt);
  const safeFileName = escapeHtml(originalName);
  const safeDownloadUrl = escapeHtml(downloadUrl);
  const safeCode = escapeHtml(code);
  const safeExpiresIn = escapeHtml(expiresIn);
  const safeFileSize = escapeHtml(formatFileSize(fileSize));
  const safeExpiryDate = escapeHtml(expiryDate.toLocaleString("en-IN"));

  await transporter.sendMail({
    from: fromAddress,
    to: recipients.join(", "),
    subject: `New transfer uploaded: ${originalName}`,
    text: [
      "A new file has been uploaded to Transfer Box.",
      "",
      `File name: ${originalName}`,
      `File size: ${formatFileSize(fileSize)}`,
      `Access code: ${code}`,
      `Download URL: ${downloadUrl}`,
      `Expires in: ${expiresIn}`,
      `Expires at: ${expiryDate.toLocaleString("en-IN")}`,
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; color: #1a1f1b; line-height: 1.6;">
        <h2 style="margin-bottom: 12px;">New Transfer Uploaded</h2>
        <p style="margin: 0 0 16px;">
          A new file has been uploaded to <strong>Transfer Box</strong>.
        </p>
        <table style="border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>File name</strong></td>
            <td style="padding: 6px 0;">${safeFileName}</td>
          </tr>
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>File size</strong></td>
            <td style="padding: 6px 0;">${safeFileSize}</td>
          </tr>
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>Access code</strong></td>
            <td style="padding: 6px 0;">${safeCode}</td>
          </tr>
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>Download URL</strong></td>
            <td style="padding: 6px 0;">
              <a href="${safeDownloadUrl}">${safeDownloadUrl}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>Expires in</strong></td>
            <td style="padding: 6px 0;">${safeExpiresIn}</td>
          </tr>
          <tr>
            <td style="padding: 6px 14px 6px 0;"><strong>Expires at</strong></td>
            <td style="padding: 6px 0;">${safeExpiryDate}</td>
          </tr>
        </table>
      </div>
    `,
  });

  return true;
}
