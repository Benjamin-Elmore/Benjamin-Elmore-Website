# Site style guide

**The ARC page is the style guide.** Every page on the site is formatted the way ARC is. When this file and the live ARC page disagree, ARC wins and this file gets fixed.

- Reference page: https://benjaminelmore.dev/ARC/ (`site/src/pages/Arc.jsx`)
- Styles: `site/public/assets/site.css`
- Pictures in this guide: `style-guide/`. Screenshots are the real ARC page at 1440px wide; blue numbers and boxes are notes, not part of the design.

## 1. The look in one screen

![ARC header with numbered parts](style-guide/01-header-desktop.jpg)

| # | Part | Format |
|---|---|---|
| 1 | Site header | Sticky, 61px, black at 85%, 1px rule below. Name in Helvetica bold uppercase, nav in mono 12px uppercase. Hides on scroll down, returns on scroll up. |
| 2 | Back link | Mono 14px, weight 600, underlined. Subpages only. |
| 3 | Eyebrow | Mono 12px, weight 600, uppercase, small white square in front. |
| 4 | Page title | Helvetica, regular weight, uppercase, two lines at most. |
| 5 | Meta line | Mono 11px uppercase, items split by " · ". |
| 6 | Picture credit | Figure tag, 1px rule, one sentence. Bottom right corner of the picture on a dark backing. |
| 7 | Jump link | Mono 13px uppercase, underlined. Under the header, never on the picture. |

Rules that hold everywhere:

- Dark only: black page, white text, no accent color.
- Square corners, 1px rules, no shadows, no boxes around text.
- Two voices: Helvetica for reading, Red Hat Mono small uppercase for labels.
- The picture or the work leads; text sits on it lightly and gets out of the way.

## 2. Color

![Color swatches](style-guide/10-color.png)

- Emphasis comes from size and position, not color.
- Text on a picture is always white over a veil of at least 0.6 black.

## 3. Type

![Type roles with sizes](style-guide/11-type.png)

- Titles are regular weight, never bold. Size carries them.
- Sentence case for sub-headings and running text. Uppercase only for titles and mono labels.
- Running text stays within 44rem.

## 4. Spacing and page column

![Spacing scale and page column](style-guide/12-spacing.png)

- Use the spacing steps, not one-off values.
- Content lines up on the page column edges: header name, section titles, text and footer share the same left edge.

## 5. Page header

![Header layout with measurements](style-guide/13-header-layout.png)

Title block order, top to bottom: back link, eyebrow, title, meta line.

- The picture is shown whole at its own shape. It is never cropped to fit text.
- The title block sits where the picture is quiet (top left on ARC) and is sized from the picture width, so it keeps clear of the subject at every window size.
- The veil covers only the corner under the text.
- Summaries and jump links go under the header. A summary becomes the lead paragraph of the first section (`section-lead`).
- A header photo that is cropped to fill (CBU Robotics) carries its tag and credit the same way: bottom right corner, dark backing (`hero--credit-corner`).

On narrower windows the picture is too short to carry text, so the block moves under it:

| 800px wide | Phone (390px) |
|---|---|
| ![Header at 800px](style-guide/03-header-narrow.jpg) | ![Header on a phone](style-guide/04-header-phone.jpg) |

Header kinds for pages without a wide picture (same title block, same order):

| Kind | Class | Used for |
|---|---|---|
| Whole picture | `hero--still hero--wide` | ARC |
| Slideshow | `hero--home` | Home |
| Photo under a veil | `hero--still` | CBU Robotics |
| Code typed behind the title | `hero--code` | MarketTesting |
| Plain | `hero--plain` | Pages with no media |

## 6. Sections

![Section layout with measurements](style-guide/14-section-layout.png)

The same thing on the page:

![ARC Overview section with numbered parts](style-guide/05-section.jpg)

| # | Part | Format |
|---|---|---|
| 1 | Section number | "01 /" in mono 11px, muted, on the title baseline. |
| 2 | Section title | Helvetica regular, uppercase, 64px at 1440. |
| 3 | Lead paragraph | 17px, up to 44rem wide, first thing in the section. |
| 4 | Figure | On black, left column. |
| 5 | Tag and caption | Tag, 1px rule, one sentence, 12px under the figure. |
| 6 | List | 16px, disc bullets, 8px between items, right column. |

Sub-blocks inside a section:

![Sub-blocks with numbered parts](style-guide/06-sub-blocks.jpg)

| # | Part | Format |
|---|---|---|
| 1 | Sub-heading | Helvetica 22px, weight 600, sentence case, 16px above the list. |
| 2 | Bullets | Short, one idea each. Bullets, not paragraphs. |
| 3 | Inline code | Mono 14px on `#161616`. Real class and function names only. |
| 4 | Second column | Blocks pair up in two equal columns with a 48px gap. |

## 7. Parts

![Figure, video, stat strip, chips, links and page end](style-guide/15-parts.png)

Stats and video on the page:

![Stat strip and video figure with numbered parts](style-guide/07-stats-and-video.jpg)

| # | Part | Format |
|---|---|---|
| 1 | Stat strip | Mono numerals, small uppercase label under each, 1px rules above and below. |
| 2 | Video figure | 16:9, poster first, muted. |
| 3 | Pause button | 44px round, bottom right of the video. |
| 4 | Tag and caption | Same as every other figure. |

How every subpage ends:

![Contact section, next project link and footer](style-guide/08-page-end.jpg)

| # | Part | Format |
|---|---|---|
| 1 | Contact section | Last numbered section. |
| 2 | Contact links | Email, LinkedIn, GitHub, Resume. |
| 3 | Next project | Mono link with an arrow, between two rules. |
| 4 | Footer | Mono small uppercase, muted. |

## 8. Motion

![Timing of the three motions](style-guide/16-motion.png)

The title block part-way through sliding away:

![ARC header while scrolling](style-guide/02-header-scrolling.jpg)

- Header words: `Words` in `site/src/components/HeroWords.jsx`.
- Slide away: `useTitleSlide` in the same file plus the `hero--slide` class. Use it whenever header text sits on a picture, photo or code.
- Pieces: `site/src/reveal.js`, runs on every page with no setup.
- Do not write a new animation per page. Reuse these three.
- Pieces already on the first screen are never hidden.
- Keyboard focus inside a block that has slid away brings it back.

## 9. Writing

- First person, plain words. No third-person lines about Ben outside labels.
- Bullets over paragraphs. One lead paragraph per section at most.
- No accents ("Resume"). Avoid `'s` possessives in new copy.
- Facts only from the project repos and Ben's notes. No invented numbers.
- Headings Ben chose stay as written.

## 10. Checklist for a page

1. Full-bleed header with the title block in order: back link, eyebrow, title, meta line.
2. Header text wrapped in `Words`; `useTitleSlide` if the text sits on a picture.
3. Any header picture has a tagged credit, in the picture corner when the picture is shown whole.
4. Sections numbered "01 / TITLE", full column from 960px, lead paragraph first.
5. Sub-blocks are a 22px sub-heading plus bullets, paired in two columns.
6. Every figure has a tag and a one-sentence caption, and is in the Gallery.
7. Page ends with Contact, next project link, footer.
8. `python tools/check_site.py` and `node tools/clickthrough.mjs` pass.
