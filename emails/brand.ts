import { SITE } from "@/lib/site";

export const COLORS = {
  ivory: "#F5F4F0",
  ink: "#23221F",
  soft: "#4A483F",
  sage: "#A5A195",
  mint: "#D4E6DF",
  mintDeep: "#6FA895",
};

export const FONT =
  "'Instrument Sans','Helvetica Neue',Helvetica,Arial,sans-serif";

export const asset = (name: string) => `${SITE.url}/email/${name}`;

export const dot = `<span style="color:${COLORS.mintDeep}">.</span>`;

export const fontFace = (weight: 400 | 500) =>
  `@font-face{font-family:'Instrument Sans';font-weight:${weight};src:url('${asset(`instrument-sans-${weight}.woff2`)}') format('woff2')}`;
