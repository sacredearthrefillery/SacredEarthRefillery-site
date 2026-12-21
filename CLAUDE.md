# Sacred Earth Refillery website — notes for Claude

This is the website for Sacred Earth Refillery, a zero-waste refill shop at 231 E 100 S, St. George, Utah (it started as a mobile refill trailer named "Gwen"). It is a plain static site: HTML, one CSS file and one small JS file. There is no build step and no framework. Every commit to the `main` branch goes live on sacredearthrefillery.com automatically (GitHub Pages; the domain and DNS stay at Porkbun). Keep the `CNAME` file in the repository root.

The person asking for changes is the business owner, not a developer. Keep explanations plain, make the change, commit it to `main` with a clear message, and tell them it will be live in a minute or two.

## Where things live

| To change… | Edit this file |
|---|---|
| Shop address, phone and weekly hours | `content/hours.json` |
| Events (events page + homepage banner) | `content/events.json` |
| Homepage text, products list, story, links | `index.html` (sections are marked with `=====` comments) |
| Events & Workshops page (intro, Yoga with Ryan card, workshops, Gwen at markets) | `events/index.html`. The homepage `#markets` section is a short teaser linking to it |
| "What makes a refillery different" page (closed-loop diagram, partner makers Rustic Strength and Root & Splendor) | `refillery/index.html`. The moving diagram is run by `js/site.js`. Only closed-loop makers go on this page; Zero Waste Store / ZWS Essentials gets its own section later |
| Refill prices (per ounce) and the "Plastic-free swaps" lists | `index.html`, "WHAT WE CARRY" section. Prices come from the owner's Square item list |
| Instagram posts | `index.html`, "INSTAGRAM" section: one `insta-slide` block per hand-picked post (the owner has a personal account, so no automatic feed). If she ever switches to a professional account, a Behold.so JSON link in `data-feed` turns on the automatic feed |
| Colors and fonts | `css/style.css`, the `:root` block at the top |
| Logo | `images/logo.webp` (big, homepage hero) and `images/logo-small.webp` (header). Tab icon: `images/favicon.svg` (a white peace sign on brown, ringed in orange and red-orange), with `images/favicon-96.png`, `images/apple-touch-icon.png` and `favicon.ico` made from it |
| Photos | `images/` — keep the same file names, or update the `src` in `index.html`. Photos in `.photo-grid`, `.how-photos` and `.gallery` open big when tapped; on computers they show as small side-scrolling strips |

## Hours format (`content/hours.json`)

```json
{
  "address": "231 E 100 S, St. George, UT 84770",
  "phone": "(435) 229-4080",
  "mapLink": "https://maps.app.goo.gl/...",
  "hours": [ { "day": "Monday", "hours": "Closed" }, { "day": "Tuesday", "hours": "2 – 6 PM" } ],
  "note": "Holiday hours may differ — follow us on Instagram for updates."
}
```
- Keep all seven days in order, Monday to Sunday. Use "Closed" for days off (it's shown greyed out). Today's row is highlighted automatically.
- If the hours or address change, also update the `openingHoursSpecification` / `address` block in the JSON-LD near the top of `index.html`, and remind the owner to update their Google Business listing so the two match.

## Events format (`content/events.json`)

```json
{ "title": "Spring Market", "date": "2027-03-14", "time": "10 AM – 2 PM",
  "location": "Town Square", "address": "...", "description": "...",
  "links": [ { "label": "RSVP", "url": "https://..." } ] }
```
- `date` must be `YYYY-MM-DD`. Past events hide themselves automatically, so there's no need to delete them.
- The soonest upcoming event also appears as a banner on the homepage.

## Brand kit
- Logo: the "Sacred Earth" groovy wordmark with flowers, butterflies and a peace sign. It should be one of the first things visitors see (homepage hero). The logo files have a transparent background; keep them on light backgrounds (cream/sand).
- Brand colors: #E59A45 orange, #CE5531 red-orange, #9D3122 deep red, #784322 brown, #9BBEA3 sage, #255556 teal, #897D31 olive. They are set as variables in `css/style.css`. Olive and orange are too light for small text on cream: use them for large headings, backgrounds or buttons with dark text.
- Brand font "Hippie Flower" (FontSpace) appears only inside the logo image. Website headings use Caprasimo (a free 70s-style font the owner chose to go with Hippie Flower; it has one weight, so keep headings at font-weight 400) and body text uses Nunito (Google Fonts). Only add Hippie Flower as a web font if the owner confirms its license allows website use and supplies the font file.
- The storefront (address, hours) comes before the trailer on the homepage. Gwen, the trailer, and the weekly "Yoga with Ryan" card (Tuesdays 10 AM, also live on Insight Timer in the colder season) are on the Events & Workshops page (`events/index.html`); the homepage `#markets` section is a short teaser. Menu order: Visit the Shop, What We Carry, Our Story, Events & Workshops, Why Refill.

## Search (SEO)
- The homepage JSON-LD lists the service area (`areaServed`), keywords and the refill catalog; the events page has a weekly Yoga with Ryan `Event`; the Why Refill page has a visible FAQ with matching `FAQPage` JSON-LD. If you change FAQ text, change both.
- The "a short drive from Washington, Santa Clara, Ivins, Hurricane… Springdale" line in the Visit section is the visible service-area text. Keep town names real and nearby.
- Update `<lastmod>` in `sitemap.xml` when a page changes a lot.

## Rules
- Always keep JSON valid (double quotes, commas between items, no trailing comma). Validate before committing.
- Don't invent business facts (addresses, prices, hours). Ask the owner.
- Keep the look consistent: reuse existing classes in `css/style.css` rather than adding inline styles.
- Compress new photos (WebP, under ~300 KB, about 1600px on the long side) before adding them.
- Don't touch DNS or email settings. The domain's email forwarding runs through Porkbun's MX records.
