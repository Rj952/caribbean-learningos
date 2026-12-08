# Caribbean LearningOS™

**One Caribbean. Every classroom. Every learner.**

Caribbean LearningOS is a curriculum-aware workspace for Caribbean educators. It supports the full improvement cycle: **Plan → Teach → Assess → Analyse → Intervene → Reflect → Improve**. Artificial intelligence supports, and never replaces, professional judgement.

Conceptualised by **Dr. Rohan Jowallah**.

**Use it now:** https://rj952.github.io/caribbean-learningos/

This is the **Teacher Edition 0.1 (free pilot)**. It is a working app, not a mock-up: every feature listed as built saves real data, runs real calculations and exports real files.

## What it does

| Module | In this edition |
|---|---|
| Curriculum Intelligence | Objectives with jurisdiction, level, grade, subject, strand, code, source document, page, version, date and reviewer. Only objectives checked against a named source are marked **verified**. CSV import. The app never invents objective codes; the six starter objectives are clearly marked as examples. |
| Teacher Workspace | Lesson planning with all 14 inputs and 12 outputs from the brief. Regenerate one section without touching the rest. Autosave, version history with restore, export to Word (.docx), Markdown and Print/PDF. |
| Differentiation | Support, core, extension and access-arrangement tiers with UDL prompts. No disability inference or diagnosis. |
| Assessment Intelligence | Eight question types, rubric, mark scheme. Paste scores to get item difficulty, upper–lower discrimination, item–total correlation, Cronbach's alpha, mastery by objective and a score distribution, with honest small-sample warnings. |
| Early Intervention | Evidence → possible gap → recommendation → **teacher approval** → sessions and observations → reassessment → progress verdict. No risk scores, no permanent labels. |
| Learning Coach | Student practice with teacher-set assistance levels 0–5, enforced in code (hints before solutions; answers only at level 5). |
| JudgementLab | Four Caribbean dilemmas, nine-step reasoning, rubric on reasoning quality, not agreement. |
| Caribbean Library | Attributed resources tagged as historical evidence, scholarship, oral tradition, teaching resource, data, or AI-generated. |
| AI provider independence | Works with **no AI at all** (free template engine). Optionally connect your own Anthropic, OpenAI or Gemini key; outputs are validated and labelled, with template fallback. |
| Offline | Installable; works offline after the first visit. AI is shown as needing internet. |
| Accessibility | Text size, high contrast, dark theme, reduced motion, wider spacing, keyboard navigation, skip link, visible focus, screen-reader labels. Target: WCAG 2.2 AA (independent testing still required). |

See **Platform status** inside the app (or [STATUS.md](STATUS.md)) for the full built / partial / roadmap register against the engineering brief.

## Privacy and cost model

- **No server, no accounts, no tracking, no running cost.** GitHub Pages only delivers the files.
- All work stays in the teacher's own browser (localStorage). Back up with *Settings → Download backup*.
- Optional AI: the teacher's own key, kept in their browser, sent only to the chosen provider. Learner names and scores are never put in a prompt. A Content-Security-Policy blocks every other outside connection.
- Use learner initials or codes in score data.

## Develop

```bash
node tests/engine.test.mjs        # 25 engine tests, no dependencies
python3 -m http.server 8000       # preview at http://localhost:8000
```

Code: `assets/js/engine.js` (pure logic, tested), `store.js` (device storage), `ai.js` (provider layer), `docx.js` (Word export), `app.js` (interface). Styles: `assets/css/learningos.css`.

## Licence

© 2026 Dr. Rohan Jowallah. All rights reserved. The source is visible for evaluation; see [LICENSE](LICENSE). Fonts (Gloock, Atkinson Hyperlegible) are under the SIL Open Font License 1.1.
