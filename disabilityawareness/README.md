# Disability Awareness site (artalivestudio.com/disabilityawareness)

The Able Art Alliance branch of Art Alive Studios. Plain HTML pages, no build step needed to publish: push with GitHub Desktop and GitHub Pages serves them.

## Pages
- `index.html` home
- `learn/community/`, `learn/businesses/`, `learn/job-seekers/` the three Learn guides
- `games/` games hub, with `puzzles/` (22), `trivia/` (10), `wheel/` (Wheel of Awareness) and `career-town/`
- `events/` 2027 events, plus `events/art-alive-studios-2027.ics` (add-to-calendar file)
- `press/` the December 2, 2026 press release
- Shared look: `assets/da.css`, small scripts: `assets/da.js`, pictures: `assets/img/`, films: `assets/video/`

## Adding the two films that are still missing
The pages already point to these files. Until they exist, the page shows "Film premieres soon" / "Film coming soon".
- `assets/video/able-artists.mp4` (home page): *Able Artists Gallery* documentary
- `assets/video/job-seekers.mp4` (job seekers page): *Able Tips for Job Seekers*

Export from Premiere as H.264 MP4, 1280×720, about 2 Mbps (keep each file under 100 MB, GitHub's limit), name it exactly as above, drop it in `assets/video/`, and push.

## Puzzle story videos
The old Vimeo links stopped working (Vimeo answers 403), so every puzzle now plays its clip from `assets/video/puzzles/<puzzle>.mp4` (compressed copies of the animated art in `Ability ART ALLIANCE/ART originals`, and of the 3D gallery's clips for the four blindness puzzles).
- `good-fit.mp4` is a slow zoom over the painting, because no animated clip for Good Fit was found on the computer. Drop the real clip in with the same name to replace it.

## Career Town
`games/career-town/` is the unpacked version of `Career Town (deploy).html`: the same game in normal files (2 MB instead of one 10 MB file), with React served from this site.

## Interim links to update later
- "Join now" ($1/month) and "Shop merch" still go to the Wix store pages. Swap in Stripe payment links before Wix is cancelled.
- Puzzle "Buy This Art" buttons inside `games/puzzles/*.html` also point to Wix product pages.

Contact on every page: bfox@oraclinical.com · 732-917-1775.
