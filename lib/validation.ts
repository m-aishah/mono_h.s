const EMAIL_PATTERN =
  /^[^\s@()<>[\]\\,;:"]+@[^\s@()<>[\]\\,;:"]+\.[^\s@()<>[\]\\,;:"]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_PLACE_LENGTH = 120;

export function parseEmail(value: unknown) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email))
    return null;
  return email;
}

export function parsePlace(value: unknown) {
  if (typeof value !== "string") return null;
  const place = value.trim().replace(/\s+/g, " ").slice(0, MAX_PLACE_LENGTH);
  return place || null;
}
