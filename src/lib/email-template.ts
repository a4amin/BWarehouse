const brand = "Bakhtar Online Warehouse";

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]!,
  );
}

export function warehouseEmail(
  subject: string,
  message: string,
  code?: string,
) {
  const url = process.env.APP_URL;
  const text = [
    code ? `Your sign-in code is ${code}.\n\n${message}` : message,
    brand,
    url,
  ]
    .filter(Boolean)
    .join("\n\n");
  const paragraphs = escapeHtml(message)
    .split(/\n{2,}/)
    .map(
      (paragraph) =>
        `<p style="margin:0 0 16px;line-height:1.6">${paragraph.replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
  const action = code
    ? `<div style="background:#f2f4fa;border-radius:8px;padding:18px;margin:0 0 20px;text-align:center;color:#070f3d;font-size:32px;font-weight:bold;letter-spacing:6px">${escapeHtml(code)}</div>`
    : "";
  const link =
    !code && url && /^https?:\/\//.test(url)
      ? `<a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 18px;background:#070f3d;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold">Open the warehouse</a>`
      : "";
  const html = `<!doctype html>
<html lang="en"><body style="margin:0;background:#f5f6f8;font-family:Arial,sans-serif;color:#252b40">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e6e7ed">
<tr><td style="background:#070f3d;border-bottom:4px solid #ea1f25;padding:20px 24px;color:#ffffff;font-size:17px;font-weight:bold">${brand}</td></tr>
<tr><td style="padding:24px;font-size:16px">
<h1 style="color:#070f3d;font-size:24px;margin:0 0 18px">${escapeHtml(subject)}</h1>
${action}${paragraphs}${link}
</td></tr>
<tr><td style="background:#f2f4fa;padding:16px 24px;font-size:13px;color:#52586b">Bakhtar Community Organisation</td></tr>
</table></td></tr></table></body></html>`;
  return { text, html };
}
