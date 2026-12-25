export const SITE = {
  name: "MONO by H.S",
  url: "https://monobyhs.com",
  description:
    "Comfortable, cool basics that become part of what you wear every day. For women and men. First drop, 6 February 2027.",
  email: "hello@monobyhs.com",
  instagram: {
    handle: "mono_h.s",
    url: "https://www.instagram.com/mono_h.s/",
  },
} as const;

export const LAUNCH = {
  at: Date.parse("2027-02-06T12:00:00+01:00"),
  day: "6 February",
  date: "6 February 2027",
  time: "12:00 GMT+1",
} as const;

export const SOUNDS: { ambient: string | null; zip: string } = {
  ambient: "/sound/forest.m4a",
  zip: "/sound/zip.m4a",
};
