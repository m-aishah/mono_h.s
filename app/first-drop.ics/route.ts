import { LAUNCH, SITE } from "@/lib/site";

export const dynamic = "force-static";

const HOUR = 3_600_000;

const timestamp = (time: number) =>
  new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, "");

export function GET() {
  const event = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${SITE.name}//First drop//EN`,
    "BEGIN:VEVENT",
    "UID:first-drop@monobyhs.com",
    `DTSTAMP:${timestamp(LAUNCH.at)}`,
    `DTSTART:${timestamp(LAUNCH.at)}`,
    `DTEND:${timestamp(LAUNCH.at + HOUR)}`,
    `SUMMARY:${SITE.name}\\, first drop`,
    `URL:${SITE.url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${SITE.name}\\, first drop`,
    "TRIGGER:-PT15M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  return new Response(event, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mono-first-drop.ics"',
    },
  });
}
