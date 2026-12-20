# AI Literacy, Pedagogy & Leadership

An interactive, consultant-guided eight-week course for educators and academic
leaders, with a Live Pulse of news, research, policy and legislation that
refreshes every 24 hours.

**Created by Dr. Rohan Jowallah, Ed.D., FHEA. All rights reserved** (see `LICENSE`).

## How it works

| Part | Where | What it does |
| --- | --- | --- |
| Course site | `index.html`, `assets/` | Single-page site: voyage chart, 8 ports (weeks), 12 interactive tools, logbook, completion record |
| Course text | `assets/js/course-data.js` | Every word of the weekly content. Edit here. |
| Interactive tools | `assets/js/widgets.js` | CRAFT Builder, ACRE Evaluator, CARE Decision Lab, SAMR sorter, AI Use Level Finder, UDL planner and more |
| Live Pulse data | `data/pulse.json` | Rewritten daily by the workflow below |
| Daily updater | `scripts/update_pulse.py` + `.github/workflows/daily-pulse.yml` | Pulls Google News (news, policy & legislation, practice) and OpenAlex (new research) every 24 hours; drops expired items |

## Consultant check-ins (lighthouses)

Week 1 is open. Every later week opens only with a code that the consultant
gives at a check-in. Only SHA-256 hashes of the codes are stored in the site.

* New cohort, new codes: run `python3 scripts/make_codes.py`, keep the printed
  codes private, and paste the printed hashes into `checkpointHashes` in
  `assets/js/course-data.js`.
* Participants press **Request my check-in**, which opens an email to the
  consultant with their progress and reflection.

The check-in codes are a soft gate. They stop casual skipping ahead, but a
technically skilled person could read the page source. Keep the
consultant-only materials (rubrics, facilitator notes, the full manual) out of
this repository and share them at check-ins.

## Adding videos

In `course-data.js`, put the YouTube video ID in a week's `video.youtube`
(for `https://youtu.be/AbC123xyz`, the ID is `AbC123xyz`). Until then the week
shows a "video in production" panel.

## Where it runs now

This copy lives inside the Caribbean LearningOS repository at `courses/ai-literacy/` and is served at **https://caribbeanlearningos.com/courses/ai-literacy/**. The LearningOS daily workflow (`.github/workflows/update.yml`) runs `courses/ai-literacy/scripts/update_pulse.py` every 24 hours and redeploys the site. The standalone instructions below apply if the course is moved to its own repository.

## Publishing on GitHub Pages (standalone)

1. Push this folder to a repository under the Rj952 account.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Settings → Actions → General → Workflow permissions → **Read and write**.
4. Actions tab → **Daily Live Pulse** → **Run workflow** once to fill the feed.
5. Optional: Settings → Secrets and variables → Actions → Variables → add
   `PULSE_CONTACT` (an email) for faster OpenAlex requests.

The site will be served at `https://rj952.github.io/<repository-name>/`, on the
same domain as Dr. Jowallah's other GitHub Pages sites.

## Showing it on another of your GitHub sites

Link to it, or embed it in any page with:

```html
<iframe src="https://rj952.github.io/<repository-name>/" title="AI Literacy, Pedagogy & Leadership"
  style="width:100%;height:90vh;border:0" loading="lazy"></iframe>
```

Or copy this whole folder into a subfolder of the other site's repository
(for example `/courses/ai-literacy/`) and copy the workflow into that repo's
`.github/workflows/`, changing the paths to that subfolder.
