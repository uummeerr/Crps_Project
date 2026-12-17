# Dr Tariq Tramboo — website

The personal website of Dr Tariq Tramboo, a pain physician in Srinagar, Kashmir. It covers his work in chronic pain and Complex Regional Pain Syndrome, his procedure workshops for other physicians, a blog, and how to book a consultation.

Built with [Next.js](https://nextjs.org) 16 (App Router) and React 19.

## Running it

```bash
npm install
npx vercel env pull   # fetch DATABASE_URL and the other settings into .env.local
npm run db:setup      # create the tables (safe to run again)
npm run dev           # http://localhost:3000
npm run build         # production build; needs the database
npm run lint
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | Pages (home, expertise, workshops, blog, contact, media credits), the staff area under `manage/`, the sitemap and robots file, and the stylesheets |
| `src/components/` | Page sections and shared pieces (menu, footer, theme switch, scroll effects) |
| `src/content/` | All the text: the doctor's details, treatments, workshops, blog fields, booking rules, sample figures |
| `src/lib/` | Helpers: database, logins, blog loading, booking slots, scroll measurement (GSAP), smooth scrolling (Lenis) |
| `db/schema.sql` | The database tables |
| `public/images/` | Photos and the clinic film |
| `public/passage/` | Frames of the scroll film behind the lower half of the home page |
| `scripts/build-passage-film.sh` | Rebuilds those frames from the source clips |

Contact details, the menu and the site name are set once in `src/content/site.js`.

## Database and logins

Blog posts and "Book a Call" requests are stored in a Postgres database (Neon, added to the Vercel project from its Storage tab). The tables are in `db/schema.sql`; `npm run db:setup` creates them and, the first time, copies the fields and sample posts from `src/content/blog.js`.

The staff area is at `/manage`:

| Page | Who | What |
| --- | --- | --- |
| `/manage` | anyone | Choose "Login as Doctor" or "Login as Receptionist" and enter the password |
| `/manage/doctor` | doctor | Write, edit and delete blog posts, and add or remove cover photos. Add, rename and remove fields (topics): removing a field keeps its posts and sets their field to "None". Changes show on the site straight away |
| `/manage/receptionist` | receptionist | Call requests from the contact page. Clicking a WhatsApp number opens a chat with the confirmation message typed in; the "Message sent" switch records that it went. Marking a request "Patient cancelled" asks for the reason and frees its slot |
| `/manage/receptionist/timings` | receptionist | The doctor's shifts for each day, a week at a time. Patients can book only the slots inside these shifts; a day with no shifts is closed. "Set timings for many days" puts the same hours (10:00 am to 5:00 pm unless changed) on every day between two dates |

Slot length, how far ahead patients can book and how many weeks ahead shifts can be set are in `src/content/booking.js`. The open days and hours come from the shifts the receptionist saves (India time). Until shifts are saved, no date can be booked.

Settings, kept in the Vercel project (Settings → Environment Variables), never in the code:

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Added automatically when Neon is connected |
| `BLOB_READ_WRITE_TOKEN` | The **Public** Blob store's read-write token (vercel.com → Storage → the store → `.env.local` tab). Needed for cover photos: the doctor's browser uploads them straight to the store, so there is no size limit |
| `SESSION_SECRET` | 64 random characters that sign the login cookie: `openssl rand -hex 32` |
| `DOCTOR_PASSWORD_HASH` | The doctor's password, scrambled: `node scripts/hash-password.mjs 'the-password'` |
| `RECEPTIONIST_PASSWORD_HASH` | The receptionist's password, scrambled the same way |

To change a password, make a new hash, replace the value in Vercel, and redeploy. Changing `SESSION_SECRET` logs everyone out.

## Blog layout reference

The Blog, Expertise, and Workshops hero titles use `clamp(29px, 3.65vw, 52px)` in [`src/app/globals.css`](src/app/globals.css). The Blog title uses font weight `800`. The footer has `32px` of top padding in the same file.

The previous consultation section dimensions are saved here for reference.

| Element | Saved setting |
| --- | --- |
| Consultation section | Centered, with width `min(960px, 100% - 32px)` and vertical padding `clamp(40px, 5vw, 72px)` |
| Consultation title | `clamp(32px, 4.4vw, 62px)` with a maximum line width of `22ch` |
| Space below the consultation section | Bottom margin `clamp(24px, 3vw, 40px)` before the footer |

## Before launch

Some content is placeholder and is marked on the site with a "Sample" badge:

- the headline figures and patient testimonials in `src/content/proof.js`
- the stock photos and film footage listed in `src/content/stock.js` (credited on `/media-credits`)

## Motion and accessibility

Scroll animations, the scroll film and smooth scrolling all switch off when the visitor's device asks for reduced motion; the page then shows everything in its finished state. The scroll film also stays off when the visitor has turned on data saving.
