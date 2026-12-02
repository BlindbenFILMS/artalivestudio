# Disability Awareness site (artalivestudio.com/disabilityawareness)

The Able Art Alliance branch of Art Alive Studios. Plain HTML pages, no build step needed to publish: push with GitHub Desktop and GitHub Pages serves them.

## Pages
- `index.html` home
- `learn/community/`, `learn/businesses/`, `learn/job-seekers/` the three Learn guides
- `games/` games hub, with `puzzles/` (22), `trivia/` (10), `wheel/` (Wheel of Awareness) and `career-town/`
- `events/` 2027 events, plus `events/art-alive-studios-2027.ics` (add-to-calendar file)
- `press/` the December 2, 2026 press release
- Shared look: `assets/da.css`, small scripts: `assets/da.js`, pictures: `assets/img/`, films: `assets/video/`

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
- "Join now" ($1/month) and "Shop merch" still go to the Wix store pages. Swap in Stripe payment links before Wix is cancelled.
- Puzzle "Buy This Art" buttons inside `games/puzzles/*.html` also point to Wix product pages.

Contact on every page: bfox@oraclinical.com · 732-917-1775.
