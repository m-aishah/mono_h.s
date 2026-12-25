import { LAUNCH, SITE } from "@/lib/site";

const COLORS = {
  ivory: "#F5F4F0",
  ink: "#23221F",
  soft: "#4A483F",
  sage: "#A5A195",
  mint: "#D4E6DF",
  mintDeep: "#6FA895",
};

const FONT = "'Instrument Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

const asset = (name: string) => `${SITE.url}/email/${name}`;
const calendarUrl = `${SITE.url}/first-drop.ics`;

export const leaveUrl = `mailto:${SITE.email}?subject=${encodeURIComponent("Leave the list")}`;

const dot = `<span style="color:${COLORS.mintDeep}">.</span>`;

const fontFace = (weight: 400 | 500) =>
  `@font-face{font-family:'Instrument Sans';font-weight:${weight};src:url('${asset(`instrument-sans-${weight}.woff2`)}') format('woff2')}`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>You’re on the list</title>
<style>
${fontFace(400)}
${fontFace(500)}
:root{color-scheme:light only}
a{color:${COLORS.ink}}
@media (max-width:599px){
.gutter{padding-left:24px!important;padding-right:24px!important}
.title{font-size:42px!important;line-height:44px!important}
}
</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.ivory};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden">First drop, ${LAUNCH.day}. You’ll hear before everyone else.${"&#847;&zwnj;&nbsp;".repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.ivory}">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:${FONT};color:${COLORS.ink}">
<tr><td>
<a href="${SITE.url}"><img src="${asset("label.jpg")}" width="600" alt="${SITE.name}" style="display:block;width:100%;height:auto;border:0"></a>
</td></tr>
<tr><td class="gutter" style="padding:36px 48px 0">
<h1 class="title" style="margin:0;font-size:56px;line-height:58px;font-weight:500;letter-spacing:-0.035em">You’re on the list${dot}</h1>
<p style="margin:22px 0 0;font-size:19px;line-height:30px;color:${COLORS.soft}">Thank you for being here this early. When the first drop opens, you’ll hear before everyone else.</p>
</td></tr>
<tr><td class="gutter" style="padding:36px 48px 0">
<table role="presentation" width="320" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:320px">
<tr><td><img src="${asset("tag.png")}" width="320" alt="" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td bgcolor="${COLORS.ink}" style="padding:8px 28px 30px;color:${COLORS.ivory}">
<p style="margin:0;font-size:16px;line-height:24px">First drop</p>
<p style="margin:4px 0 0;font-size:36px;line-height:42px;font-weight:500;letter-spacing:-0.03em">${LAUNCH.day}${dot}</p>
<p style="margin:8px 0 0;font-size:16px;line-height:24px">${LAUNCH.time}</p>
</td></tr>
</table>
</td></tr>
<tr><td class="gutter" style="padding:28px 48px 0">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr><td bgcolor="${COLORS.mint}" style="border:1.5px solid ${COLORS.ink}">
<a href="${calendarUrl}" style="display:inline-block;padding:16px 28px;font-size:17px;line-height:24px;font-weight:500;color:${COLORS.ink};text-decoration:none">Add it to your calendar</a>
</td></tr>
</table>
</td></tr>
<tr><td style="padding:60px 0 0">
<img src="${asset("linen.jpg")}" width="600" alt="Soft folds of ivory cloth in morning light" style="display:block;width:100%;height:auto;border:0">
</td></tr>
<tr><td class="gutter" style="padding:36px 48px 0">
<p style="margin:0;font-size:26px;line-height:35px;font-weight:500;letter-spacing:-0.02em">Comfortable, cool basics that become part of what you wear every day${dot}</p>
<p style="margin:22px 0 0;font-size:17px;line-height:28px;color:${COLORS.soft}">Until then, we’re on Instagram at <a href="${SITE.instagram.url}" style="color:${COLORS.ink}">@${SITE.instagram.handle}</a>. You can also reply to this email. We’d love to hear from you.</p>
</td></tr>
<tr><td class="gutter" style="padding:52px 48px 44px">
<div style="border-top:1.5px dashed ${COLORS.sage};font-size:1px;line-height:1px">&nbsp;</div>
<p style="margin:22px 0 0;font-size:14px;line-height:23px;color:${COLORS.soft}">You’re getting this because you joined the list at <a href="${SITE.url}" style="color:${COLORS.ink}">monobyhs.com</a>.</p>
<p style="margin:10px 0 0;font-size:14px;line-height:23px"><a href="${leaveUrl}">Leave the list</a> &nbsp;&nbsp; <a href="${SITE.url}/privacy">Privacy</a></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const text = `You’re on the list.

Thank you for being here this early. When the first drop opens, you’ll hear before everyone else.

First drop
${LAUNCH.date}, ${LAUNCH.time}

Add it to your calendar: ${calendarUrl}

Until then, we’re on Instagram at @${SITE.instagram.handle}: ${SITE.instagram.url}
You can also reply to this email. We’d love to hear from you.

${SITE.name}
${SITE.url}

You’re getting this because you joined the list at monobyhs.com.
To leave, reply with "Leave the list". Privacy: ${SITE.url}/privacy
`;

export const welcomeEmail = { subject: "You’re on the list", html, text };
