# Sacred Earth Refillery website — notes for Claude

This is the website for Sacred Earth Refillery, a zero-waste refill shop at 231 E 100 S, St. George, Utah (it started as a mobile refill trailer named "Gwen"). It is a plain static site: HTML, one CSS file and one small JS file. There is no build step and no framework. Every commit to the `main` branch goes live on sacredearthrefillery.com automatically (GitHub Pages; the domain and DNS stay at Porkbun). Keep the `CNAME` file in the repository root.

The person asking for changes is the business owner, not a developer. Keep explanations plain, make the change, commit it to `main` with a clear message, and tell them it will be live in a minute or two.

## Where things live

| To change… | Edit this file |
|---|---|
| Shop address, phone and weekly hours | `content/hours.json` |
| Events (events page + homepage banner) | `content/events.json` |
| Homepage text, products list, story, links | `index.html` (sections are marked with `=====` comments) |
| Events page intro text | `events/index.html` |
| Colors and fonts | `css/style.css`, the `:root` block at the top |
| Photos | `images/` — keep the same file names, or update the `src` in `index.html` |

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

## Rules
- Always keep JSON valid (double quotes, commas between items, no trailing comma). Validate before committing.
- Don't invent business facts (addresses, prices, hours). Ask the owner.
- Keep the look consistent: reuse existing classes in `css/style.css` rather than adding inline styles.
- Compress new photos (WebP, under ~300 KB, about 1600px on the long side) before adding them.
- Don't touch DNS or email settings. The domain's email forwarding runs through Porkbun's MX records.
