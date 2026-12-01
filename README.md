# Dr Tariq Tramboo — website

The personal website of Dr Tariq Ahmad Tramboo, a pain physician in Srinagar, Kashmir. It covers his work in chronic pain and Complex Regional Pain Syndrome, his procedure workshops for other physicians, a blog, and how to book a consultation.

Built with [Next.js](https://nextjs.org) 16 (App Router) and React 19.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/app/` | Pages (home, expertise, workshops, blog, contact, media credits), the sitemap and robots file, and the stylesheets |
| `src/components/` | Page sections and shared pieces (menu, footer, theme switch, scroll effects) |
| `src/content/` | All the text: the doctor's details, treatments, workshops, blog posts, sample figures |
| `src/lib/` | Helpers: blog loading, scroll measurement (GSAP), smooth scrolling (Lenis) |
| `public/images/` | Photos and the clinic film |
| `public/passage/` | Frames of the scroll film behind the lower half of the home page |
| `scripts/build-passage-film.sh` | Rebuilds those frames from the source clips |

Contact details, the menu and the site name are set once in `src/content/site.js`.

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
