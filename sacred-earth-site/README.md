# sacredearthrefillery.com

Website for Sacred Earth Refillery, a zero-waste refill shop in St. George, Utah.

## How to make changes

**Easiest: ask Claude.** Open Claude (claude.ai or the Claude app), connect it to this GitHub repository, and describe the change, for example:

- "Change Saturday hours to 9–3."
- "Add an event: Spring Market, March 14, 10–2 at Town Square, with this RSVP link: …"
- "Add 'Wool dryer balls' to the Handmade Alternatives list."
- "Swap the hero photo for this one" (attach the photo).

Claude makes the edit and saves it to GitHub, and the live site updates within a couple of minutes.

**By hand:** open the file on github.com, click the pencil icon, edit, and click *Commit changes*. The table in `CLAUDE.md` shows which file holds what.

## How it's hosted

- Code: this GitHub repository (`main` branch).
- Hosting: Porkbun Static Hosting, connected to this repository with GitHub Connect, so every commit to `main` goes live.
- Domain and DNS: Porkbun. Email forwarding (MX records) is also at Porkbun. Leave those records alone.
