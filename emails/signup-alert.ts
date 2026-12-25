import { SITE } from "@/lib/site";
import { asset, COLORS, dot, FONT, fontFace } from "./brand";

export type Signup = {
  email: string;
  total?: number;
  listUrl?: string;
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

function countLine(total?: number) {
  if (!total) return "";
  return total === 1 ? "That’s your first one." : `That’s ${total} people now.`;
}

export function signupAlert({ email, total, listUrl }: Signup) {
  const count = countLine(total);

  const button = listUrl
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px">
<tr><td bgcolor="${COLORS.mint}" style="border:1.5px solid ${COLORS.ink}">
<a href="${escapeHtml(listUrl)}" style="display:inline-block;padding:16px 28px;font-size:17px;line-height:24px;font-weight:500;color:${COLORS.ink};text-decoration:none">Open the list</a>
</td></tr>
</table>`
    : "";

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>Someone joined the list</title>
<style>
${fontFace(400)}
${fontFace(500)}
</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.ivory}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.ivory}">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:${FONT};color:${COLORS.ink}">
<tr><td style="padding:40px 24px 44px">
<img src="${asset("logo.png")}" width="120" alt="${SITE.name}" style="display:block;border:0">
<h1 style="margin:36px 0 0;font-size:36px;line-height:42px;font-weight:500;letter-spacing:-0.03em">Someone joined${dot}</h1>
<p style="margin:18px 0 0;font-size:19px;line-height:30px;word-break:break-word">${escapeHtml(email)}</p>
<p style="margin:4px 0 0;font-size:17px;line-height:28px;color:${COLORS.soft}">${count}</p>
${button}
<div style="margin-top:44px;border-top:1.5px dashed ${COLORS.sage};font-size:1px;line-height:1px">&nbsp;</div>
<p style="margin:20px 0 0;font-size:14px;line-height:23px;color:${COLORS.soft}">Their welcome email goes out by itself. If they share their city, it appears in the list a moment later.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `${email} joined the MONO list.`,
    count,
    listUrl && `Open the list: ${listUrl}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return { subject: `${email} joined the list`, html, text };
}
