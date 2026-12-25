# MONO by H.S

The pre-launch website for [monobyhs.com](https://monobyhs.com).

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Settings

| Name            | What it is                                                            |
| --------------- | --------------------------------------------------------------------- |
| `SHEET_URL`     | Web app link from the Google Sheet script                             |
| `SHEET_SECRET`  | Printed when you run `setup` in the script                            |
| `SHEET_LINK`    | The normal link to the sheet, used by the button in your signup alert |
| `SMTP_HOST`     | Mail server, `smtp.mailgun.org` or `smtp.eu.mailgun.org`              |
| `SMTP_PORT`     | `587` unless your mail server says otherwise                          |
| `SMTP_USER`     | Mailgun SMTP login                                                    |
| `SMTP_PASSWORD` | Mailgun SMTP password                                                 |

The list lives in a private Google Sheet. The script it needs is in `google-sheet/Code.gs`. Mailgun sends the welcome email the first time someone joins.

## Where things are

- `lib/site.ts`: launch date, email, Instagram, sounds
- `components/prelaunch/sections`: the words and layout of each part
- `components/prelaunch/sections/film.ts`: the pictures in "This is the look"
- `components/prelaunch/engine`: scrolling, moving cloth, zip and sound
- `components/loader`: the loading screen people see on slow connections
- `app/privacy`: privacy page
- `app/api/waitlist`: saves emails to the list
- `emails`: the welcome email and the alert you get when someone joins, pictures are in `public/email`
