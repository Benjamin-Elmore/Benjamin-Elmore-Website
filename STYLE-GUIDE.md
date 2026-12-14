# Site style guide

The ARC page is the reference. Every other page follows the rules here. Values are the ones in `site/public/assets/site.css`; sizes in px are what a 1440px-wide window shows.

## 1. Principles

- Dark only: black page, white text. No light theme.
- The picture or the work leads. Text sits on it lightly and gets out of the way.
- Square corners everywhere (`--radius: 0`). Thin 1px rules, no boxes or shadows.
- Two type voices: Helvetica for reading, Red Hat Mono in small uppercase for labels.
- Motion is short and happens once. Nothing loops except media the reader can pause.
- Every moving thing has a still version for reduced motion and for no JavaScript.

## 2. Color

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#000000` | Page background |
| `--color-surface` | `#0d0d0d` | Raised blocks |
| `--color-text` | `#ffffff` | Body text, titles |
| `--color-muted` | `#bdb9b1` | Captions, section numbers, secondary lines |
| `--color-border` | `#575550` | 1px rules and tag outlines |
| `--color-code-bg` | `#161616` | Code blocks |
| `--color-accent`, `--color-focus` | `#ffffff` | Links, focus rings |

- No accent color. Emphasis comes from size, weight and position.
- Text over a picture is always `#fff` over a veil of at least 0.6 black (4.5:1 for small text).

## 3. Type

| Role | Font | Size | Weight | Case and spacing |
|---|---|---|---|---|
| Page title (h1) | `--font-display` (Helvetica display stack) | `clamp(2.75rem, 9vw, 5.5rem)`; on a whole-picture header 4% of the picture width | 400 | Uppercase, -0.02em, line height 1.02 |
| Section title (h2) | `--font-display` | up to 64px | 400 | Uppercase, -0.01em |
| Section number ("01 /") | `--font-mono` | 11px | 400 | Uppercase, 0.14em, muted |
| Sub-heading (h3) | `--font-sans` | 22px | 600 | Sentence case |
| Lead paragraph | `--font-sans` | 17px | 400 | Line height 1.6 |
| Body and lists | `--font-sans` | 16px | 400 | Line height 1.6 |
| Eyebrow ("Project 01") | `--font-mono` | 12px | 600 | Uppercase, 0.12em, small white square in front |
| Meta line (tech list, roles) | `--font-mono` | 11px | 400 | Uppercase, 0.14em, items split by " · " or " / " |
| Nav links | `--font-mono` | 12px | 400 | Uppercase, 0.12em |
| Back link, jump link | `--font-mono` | 13-14px | 400-600 | Underlined |
| Figure caption | `--font-sans` | 14px | 400 | Muted |
| Figure tag (ARC-05) | `--font-mono` | 11px | 400 | 0.08em, 1px rule on its right |
| Tags | `--font-mono` | 11px | 400 | Uppercase, 0.1em, 1px outline |

- Titles are regular weight, never bold. Size carries them.
- Running text stays within `--measure` (44rem).

## 4. Layout

- Page column: `--page-max` 72rem, centered, `--gutter` 16px on phones.
- Header: sticky, 61px, 1px rule below. Hides on scroll down, returns on scroll up.
- Sections: 1px top rule, `clamp(2rem, 5vw, 4rem)` space above and below, title as "NN / TITLE".
- From 60em a section uses the whole column (`page-wide`): text on the left, parallel content in two equal columns.
- Spacing steps: `--space-1` 0.25rem, `-2` 0.5, `-3` 0.75, `-4` 1, `-5` 1.5, `-6` 2, `-7` 3, `-8` 4.5rem. Use these, not one-off values.
- Tap targets are at least 44px (`--tap`).

## 5. Page header (hero)

Every page opens with a full-bleed header: edge to edge, black behind, 1px rule at the bottom.

| Kind | Class | Used for |
|---|---|---|
| Whole picture | `hero--still hero--wide` | ARC. A wide (2.4:1) picture shown whole, never cropped. |
| Slideshow | `hero--home` | Home. Photos cross-fade, with pause and arrows. |
| Photo | `hero--still` | CBU Robotics. Photo behind the title under a veil. |
| Code | `hero--code` | MarketTesting. Real code typed behind the title. |
| Plain | `hero--plain` | Pages with no media. |

Order of the title block, top to bottom:

1. Back link ("← All work"), subpages only
2. Eyebrow
3. Title
4. Meta line

Rules:

- On a whole-picture header the title block lies on the picture, top left, sized from the picture width so it never covers the subject. The veil covers only that corner.
- Below 64em the picture is too short for text, so the title block goes under it on black.
- The picture credit (figure tag plus one line) sits in the bottom right corner of the picture on its own 0.66 black backing.
- Anything longer than the meta line (summary, jump links) goes under the header, not on the picture.

## 6. Motion

| Motion | Where | Values |
|---|---|---|
| Words rise in | Header text on ARC and Home | Each word: 0.7s, rises 0.45em and fades in, `cubic-bezier(0.2, 0.7, 0.2, 1)`. Title words first, 90ms apart from 0.25s. Then the small lines in reading order, 50ms apart. |
| Title slides away | Header text on ARC (from 64em) and Home | Tied to scroll. Over the first quarter of the header height the block moves 28vw left and fades to 0. The picture stays. |
| Pieces come in | Everything below the header, every page | Each piece (title, paragraph, list item, figure, row) rises 16px and fades in over 600ms as it enters view, once. Pieces entering together follow 70ms apart, in reading order. |
| Link underline | All links | 2px line slides in from the left on hover and focus. |
| Header hide | Sticky header | 250ms slide. |

Rules:

- Code: `components/HeroWords.jsx` (`Words`, `useTitleSlide`) and `src/reveal.js`. Use these; do not write a new animation per page.
- Reduced motion: no rise, no slide, no reveal. Everything is simply there.
- No JavaScript: the built HTML shows everything.
- Keyboard focus inside a block that has slid away brings it back.
- Pieces already on the first screen are never hidden.
- Never animate layout (width, height, margins). Only `opacity` and `transform`.

## 7. Figures

- Every picture, diagram and video on a page carries a tag (ARC-01, CBU1-02, MT-01) that links to the same item in the Gallery.
- Caption: tag, 1px rule, one plain sentence saying what the figure shows.
- Diagrams use the PlantUML look: black background, white outlines, component icons.
- Videos: poster first, muted, with a pause button. No autoplay with sound.
- Photos are tagged by a credit line when they sit in a header.

## 8. Writing

- First person, plain words. No third-person lines about Ben outside labels.
- No accents ("Resume"), and avoid `'s` possessives in new copy.
- Facts only from the project repos and Ben's notes. No invented numbers.
- Headings Ben chose stay as written.

## 9. Applying this to a page

1. Pick the header kind from section 5 and keep the title block order.
2. Wrap header text in `Words` so it rises in; add `useTitleSlide` if text sits on a picture.
3. Number the sections "01 / TITLE" and use `page-wide` from 60em.
4. Tag every figure and add it to the Gallery.
5. Run `python tools/check_site.py` and `node tools/clickthrough.mjs` before a pull request.
