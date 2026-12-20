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

## Registration, payment and protected content

* **Public:** course map, frameworks, standards alignment, Live Pulse, and a Week 1 preview (Watch and the first two Learn cards).
* **Members only:** the full content of all eight weeks lives in the course database (Supabase project `crick-crack-db`, tables prefixed `alpl_`), never in this repository. Row-level security serves a week only to an **active** participant, and only after the consultant has recorded the previous check-in. Tested: unregistered, pending and anonymous users receive nothing; participants cannot activate themselves or record their own check-ins.
* **Registration:** participants register at `#/account` (email and password). Their status starts as *pending*.
* **Payment:** invoice or bank transfer by default. Add a Stripe Payment Link or PayPal link in `assets/js/course-data.js` → `payment` to show card or PayPal buttons. Set fees in `pricing`.
* **Consultant desk** (`#/admin`, visible only to emails in `alpl_admins`): mark a participant *active* once paid, record payment references, tick check-ins (each opens the next week), and edit any week's content. Participants see the "Content updated" date on each week.
* **Weekly updates:** edit a week in the consultant desk; changes reach participants immediately.

## Adding videos

In `course-data.js`, put the YouTube video ID in a week's `video.youtube`
(for `https://youtu.be/AbC123xyz`, the ID is `AbC123xyz`). Until then the week
shows a "video in production" panel.

## Where it runs now

This copy lives inside the Caribbean LearningOS repository at `courses/ai-literacy/` and is served at **https://caribbeanlearningos.com/courses/ai-literacy/**. The LearningOS daily workflow runs `courses/ai-literacy/scripts/update_pulse.py` every 24 hours and redeploys the site.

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
