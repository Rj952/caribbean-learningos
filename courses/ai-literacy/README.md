# AI Literacy, Pedagogy & Leadership

An interactive, consultant-guided eight-week course for educators and academic
leaders, with a Live Pulse of news, research, policy and legislation that
refreshes every 24 hours.

**Created by Dr. Rohan Jowallah, Ed.D., FHEA. All rights reserved** (see `LICENSE`).

## How it works

| Part | Where | What it does |
| --- | --- | --- |
| Course site | `index.html`, `assets/` | Single-page site: voyage chart, 8 ports (weeks), 12 interactive tools, logbook, completion record |
| Public course data | `assets/js/course-data.js` | Titles, objectives, Week 1 preview, fees, payment links, standards alignment |
| Interactive tools | `assets/js/widgets.js` | CRAFT Builder, ACRE Evaluator, CARE Decision Lab, SAMR sorter, AI Use Level Finder, UDL planner and more |
| Live Pulse data | `data/pulse.json` | Rewritten daily by the workflow below |
| Daily updater | `scripts/update_pulse.py` + `.github/workflows/daily-pulse.yml` | Pulls Google News (news, policy & legislation, practice) and OpenAlex (new research) every 24 hours; drops expired items |

## Institutions, cohorts and protected content

The course is delivered only by Dr. Jowallah, to institutional cohorts (minimum 2 people). There is no individual sign-up.

1. **Pathway Builder** (`#/institutions`): an institution chooses its level (Foundations, weeks 1-3; Practice, 1-6; Leadership & Transformation, 1-8; or custom weeks), its goals and cohort size, and sends an enquiry (stored in `alpl_enquiries`; falls back to email).
2. **Consultant desk** (`#/admin`, only for emails in `alpl_admins`): turn an enquiry into a cohort (seats, level, weeks, goals, generated cohort code), activate it after the contract, tick cohort check-ins (each opens the next port in the pathway for every member), mark goals achieved, suspend members, and edit any week's content (weekly updates).
3. **Members** join at `#/account` with the cohort code, then see their cohort dashboard: goals, progress and only the ports in their pathway.

The full weekly content lives in Supabase (`crick-crack-db`, tables prefixed `alpl_`), never in this repository, and is served by row-level security only to members of an active cohort after the previous check-in.

## Adding videos

In `course-data.js`, put the YouTube video ID in a week's `video.youtube`
(for `https://youtu.be/AbC123xyz`, the ID is `AbC123xyz`). Until then the week
shows a "video in production" panel.

## Publishing on GitHub Pages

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
