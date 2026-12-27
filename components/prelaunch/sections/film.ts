type Shot = {
  src: string;
  alt: string;
  seconds: number;
  scale: [number, number];
  origin?: string;
};

type Chapter = { word: string; shots: Shot[] };

export const CHAPTERS: Chapter[] = [
  {
    word: "Calm",
    shots: [
      {
        src: "/look/window-light.webp",
        alt: "Window light across a plaster wall and a low wooden bench",
        seconds: 3,
        scale: [1.16, 1],
        origin: "40% 60%",
      },
      {
        src: "/look/matcha.webp",
        alt: "A bowl of matcha in morning light",
        seconds: 2.4,
        scale: [1, 1.07],
        origin: "50% 42%",
      },
    ],
  },
  {
    word: "Clean",
    shots: [
      {
        src: "/look/blossom.webp",
        alt: "White blossom in a plain vase, with its shadow on the wall",
        seconds: 3.2,
        scale: [1.12, 1],
        origin: "45% 40%",
      },
      {
        src: "/look/pleats.webp",
        alt: "Fine pleats in slate blue cloth",
        seconds: 2.8,
        scale: [1.5, 1],
      },
    ],
  },
  {
    word: "Comfortable",
    shots: [
      {
        src: "/look/linen.webp",
        alt: "Soft folds of ivory linen",
        seconds: 3.7,
        scale: [1, 1.14],
      },
    ],
  },
  {
    word: "Cool",
    shots: [
      {
        src: "/look/denim.webp",
        alt: "Folds of deep blue denim",
        seconds: 2,
        scale: [1, 1.08],
      },
      {
        src: "/look/pears.webp",
        alt: "Pears on a dark plate in low light",
        seconds: 1.6,
        scale: [1.1, 1.02],
      },
    ],
  },
];

const CLOSING_SECONDS = 2.6;
const CUT = 0.002;
const WORD_FADE = 0.6;

const seconds = (shots: Shot[]) =>
  shots.reduce((total, shot) => total + shot.seconds, 0);

const FILM_SECONDS =
  CHAPTERS.reduce((total, { shots }) => total + seconds(shots), 0) +
  CLOSING_SECONDS;

const percent = (value: number) => `${value.toFixed(3)}%`;
const share = (value: number) => (value / FILM_SECONDS) * 100;

let elapsed = 0;
const chapters = CHAPTERS.map(({ word, shots }) => {
  const from = share(elapsed);
  const timedShots = shots.map((shot) => {
    const startsAt = elapsed;
    const start = share(elapsed);
    elapsed += shot.seconds;
    return { ...shot, startsAt, start, end: share(elapsed) };
  });
  return { word, from, until: share(elapsed), shots: timedShots };
});

export const SHOTS = chapters.flatMap(({ shots }) => shots);
const closingStart = share(elapsed);

const appear = (start: number, end: number) =>
  [
    start > 0 && `0%, ${percent(start - CUT)} { opacity: 0 }`,
    `${percent(start)}, ${percent(end)} { opacity: 1 }`,
    end < 100 && `${percent(end + CUT)}, 100% { opacity: 0 }`,
  ]
    .filter(Boolean)
    .join(" ");

const shotKeyframes = SHOTS.map(
  ({ start, end, scale: [from, to] }, i) => `
@keyframes shot-${i} { ${appear(start, end)} }
@keyframes zoom-${i} {
  0%, ${percent(start)} { transform: scale(${from}) }
  ${percent(end)}, 100% { transform: scale(${to}) }
}`,
).join("");

const wordKeyframes = chapters
  .map(({ from, until }, i) => {
    const first = i === 0;
    const last = i === chapters.length - 1;
    const highlight = [
      !first && `0%, ${percent(from)} { color: var(--stone-deep) }`,
      `${percent(first ? 0 : from + WORD_FADE)}, ${percent(until)} { color: var(--ink) }`,
      !last &&
        `${percent(until + WORD_FADE)}, ${percent(closingStart - WORD_FADE)} { color: var(--stone-deep) }`,
      `${percent(closingStart + WORD_FADE)}, 100% { color: var(--ink) }`,
    ];
    const swap = [
      !first && `0%, ${percent(from)} { opacity: 0 }`,
      `${percent(first ? 0 : from + WORD_FADE)}, ${percent(last ? 100 : until - WORD_FADE)} { opacity: 1 }`,
      !last && `${percent(until)}, 100% { opacity: 0 }`,
    ];
    return `
@keyframes word-${i} { ${highlight.filter(Boolean).join(" ")} }
@keyframes word-swap-${i} { ${swap.filter(Boolean).join(" ")} }`;
  })
  .join("");

export const FILM_KEYFRAMES = `${shotKeyframes}
@keyframes shot-closing { ${appear(closingStart, 100)} }${wordKeyframes}`;

export const scrubbed = (name: string) =>
  `${name} ${FILM_SECONDS.toFixed(2)}s linear var(--film) infinite paused`;
