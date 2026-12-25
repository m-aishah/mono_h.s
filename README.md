# MONO by H.S

The pre-launch website for [monobyhs.com](https://monobyhs.com).

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Settings

| Name                | What it is                                                   |
| ------------------- | ------------------------------------------------------------ |
| `RESEND_API_KEY`    | Resend key with full access, used to save people to the list |
| `RESEND_SEGMENT_ID` | Optional, the Resend segment new people are added to         |

The Resend account also needs a contact property called `place` (type: string).

## Where things are

- `lib/site.ts`: launch date, email, Instagram, sounds
- `components/prelaunch/sections`: the words and layout of each part
- `components/prelaunch/sections/film.ts`: the pictures in "This is the look"
- `components/prelaunch/engine`: scrolling, moving cloth, zip and sound
- `app/privacy`: privacy page
- `app/api/waitlist`: saves emails to the list
