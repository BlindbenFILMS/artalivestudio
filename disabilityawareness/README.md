# Disability Awareness site (artalivestudio.com/disabilityawareness)

The Able Art Alliance branch of Art Alive Studios. Plain HTML pages, no build step needed to publish: push with GitHub Desktop and GitHub Pages serves them.

## Pages
- `index.html` home
- `learn/community/`, `learn/businesses/`, `learn/job-seekers/` the three Learn guides. They carry the full text of the old ableartalliance.com guide pages (job checklist, interview tips, new job, awareness tips, strengths, ways to help, team building workshop, HR training, art show)
- `blog/` the eight posts from the old ableartalliance.com blog, one page each (`blog/<post>/`)
- `games/` games hub, with `puzzles/` (22), `trivia/` (10), `wheel/` (Wheel of Awareness) and `career-town/`
- `events/` 2027 events, plus `events/art-alive-studios-2027.ics` (add-to-calendar file)
- `press/` the December 2, 2026 press release
- `accessibility/` accessibility statement: what works today, how each game works with a keyboard or screen reader, what still falls short, and how to report a problem. Every page's footer links to it. When you add a film, game or feature, update it and its "last checked" date (or ask Claude to)
- `terms/` membership terms: $1/month membership, Founding Friend ($100 once or monthly), cancelling, refunds. Every page's footer links to it and to the site-wide privacy policy (`../privacy.html`, which also covers memberships and this site)
- Shared look: `assets/da.css`, small scripts: `assets/da.js`, pictures: `assets/img/`, films: `assets/video/`
- Fonts are served from this site, not Google: `assets/fonts/` (Archivo and Atkinson Hyperlegible, with their SIL Open Font License files). Headings use one variable Archivo file, `archivo-var.woff2`, set wide to match the main Art Alive site; it holds only the weights (700 to 900), widths and Latin letters the site uses, which keeps it small (40 KB). The puzzles, trivia boards and the Wheel of Awareness get Playfair Display and DM Sans from `assets/fonts/games/` (`games-fonts.css`), so no page or game here asks Google for anything. The older `archivo-700.woff2`, `archivo-800.woff2` and `archivo-900.woff2` are no longer used and can be deleted
- Look and feel (December 2026): deep navy `#151920` with the colors of the Art Alive mark. Orange buttons are for taking part (join, book, play), sky blue `#6DC1FF` is for finding your way (labels, the 3D gallery bar, links to sections), and the painted orange `#FF5D2F` and violet `#A98BFF` mark the three ways in on the home page. Labels are in sentence case. The braille dots under the home headline and in the footer spell “see play feel” and “art alive”. They are decoration, so screen readers skip them along with their small captions. The rules live at the end of `assets/da.css` under “Design refresh”
- Every photo in `assets/img/` has WebP copies next to it (`name.webp` and a smaller `name-640.webp` or `name-480.webp`). Pages offer those first and fall back to the `.jpg`. If you replace a photo, make new WebP copies too, or ask Claude to
- The pictures on the home page path cards (`path-community`, `path-business`, `path-job-seekers`) and the merch card (`merch-store`) are the old Wix home page buttons from `ALL ABLE ART FOR CLUADE\random\home page`, cut to the 16:9 shape cards use. The picture at the top of the games page (`games-scene`) is the background layer of `random\awareness games.psd`, so it has no “awareness GAMES” strip: the page heading says it in real text
- Guides, blog posts and terms print as clean black-on-white pages
- Share previews: every page has its own 1200 × 630 picture in `assets/img/share/` (navy card with the page’s headline and the braille dots; the events card uses the Breakfast by the Blind photo). It is what Facebook, LinkedIn, texts and Slack show when someone posts a link. If a headline changes, ask Claude to remake the cards. The older `assets/img/share-card.jpg` is no longer used by these pages

## Films
All four films have burned-in captions and live in `assets/video/`:
- `able-artists.mp4` (home page): *Able Artists Gallery* documentary, 5 min, 720p
- `able-community.mp4` (community page), `business-training.mp4` (business page)
- `job-seekers.mp4` (job seekers page): *Able Tips for Job Seekers*, 30 min. It is squeezed to 97 MB to stay just under GitHub's 100 MB limit per file. The chapter list under it comes from the film's title cards (`JOB_CHAPTERS` in the build script), and `#t=513` at the end of the page address starts the film at that second.

To replace a film, export from Premiere as H.264 MP4, 1280×720, keep it under 100 MB, use the same name, and push. If a film is ever missing, its page shows "Film coming soon".

## Puzzle story videos
The old Vimeo links stopped working (Vimeo answers 403), so every puzzle now plays its clip from `assets/video/puzzles/<puzzle>.mp4` (compressed copies of the animated art in `Ability ART ALLIANCE/ART originals`, and of the 3D gallery's clips for the four blindness puzzles).
- `good-fit.mp4` is a slow zoom over the painting, because no animated clip for Good Fit was found on the computer. Drop the real clip in with the same name to replace it.

## Career Town
`games/career-town/` is the unpacked version of `Career Town (deploy).html`: the same game in normal files (2 MB instead of one 10 MB file), with React served from this site.
- The city background sounds (`assets/snd-city.mp3`, `snd-fun.mp3`, `snd-market.mp3`) were never part of the Claude Design export, so the game skips them. Drop the three files into `games/career-town/assets/` and they will play.

## Accessibility
Every page and game passes an automated WCAG 2.2 AA check (axe), and every game can be played with the keyboard alone or with a screen reader:
- Puzzles and trivia: `games/game-a11y.js` adds keyboard play, spoken names for every tile and square, spoken results and focus that follows the game. Tiles are named by the part of the painting they show ("the top left piece").
- Wheel of Awareness: `games/wheel/a11y.js` reads out the wheel, the spin, the phrase so far and every guess; typing a letter on the keyboard guesses it.
- Career Town: `games/career-town/assets/a11y.js` moves focus into each pop-up, keeps Tab inside it, and Escape closes it.
- Small grey labels in the games were brightened to 4.5:1 contrast.

## Interim links to update later
- "Join now" ($1/month) and "Shop merch" still go to the Wix store pages, and "Become a Founding Friend" opens an email. Swap in the live Stripe payment links once the Stripe account is activated.
- When Stripe is live: add a "Manage your membership" link (the Stripe members' portal), and in `terms/` replace "Cancelling online from this site is coming soon" with that link. Keep Stripe's email receipts on, because the terms promise one for every payment.
- Puzzle "Buy This Art" buttons inside `games/puzzles/*.html` also point to Wix product pages.

Contact on every page: bfox@oraclinical.com · 732-917-1775.
