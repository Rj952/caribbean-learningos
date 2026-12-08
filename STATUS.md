# Platform status register (Teacher Edition 0.1)

Mapped to the Caribbean LearningOS engineering brief. Nothing marked Built is a mock-up; nothing on the Roadmap is simulated.

| Module | Status | Detail |
|---|---|---|
| Curriculum Intelligence Engine | Built | Versioned objectives with source, page, reviewer and verified/unverified status; CSV import; search. Not yet: document ingestion (RAG) from curriculum PDFs. |
| Intelligent Teacher Workspace | Built | Lesson planning with all inputs and outputs, regenerate-one-section, version history, Word/Markdown/PDF export. |
| Inclusive Education Engine | Partial | Differentiation tiers, UDL prompts, display settings (size, contrast, motion, spacing, dark). Not yet: text-to-speech, individual learning plans. |
| Assessment Intelligence Engine | Built | Eight item types, rubrics, mark schemes, item difficulty, discrimination, item–total correlation, Cronbach's alpha, mastery by objective, small-sample warnings. |
| Early Intervention Engine | Built | Evidence → possible gap → recommendation → teacher approval → sessions → reassessment → progress, with no risk scores or labels. |
| Student Adaptive Learning Engine | Partial | Learning Coach with teacher-set assistance levels 0–5 enforced in code; optional AI chat. Not yet: student accounts, adaptive pathways, mastery tracking per learner. |
| JudgementLab | Partial | Four Caribbean scenarios, nine-step reasoning, reasoning-quality rubric. The full JudgementLab product is developed separately. |
| Caribbean Knowledge & Cultural Intelligence | Partial | Attributed library that separates evidence, scholarship, oral tradition and AI output. Content is added by educators; none is pre-loaded or invented. |
| AI provider independence | Built | Anthropic, OpenAI or Gemini with your own key, model choice, structured-output validation and template fallback. |
| Offline and low-bandwidth | Built | Installable app; works offline after first visit; text-first; AI clearly shown as needing internet. |
| Literacy & Numeracy Intelligence | Roadmap | Phase 3. |
| Parent & Community Engagement | Roadmap | Phase 3; needs accounts and a secure server. |
| Leadership & Analytics dashboards | Roadmap | Phase 3; needs multi-user data and disclosure controls. |
| Multimedia Resource Studio | Roadmap | Phase 4. |
| Educational Research Laboratory | Roadmap | Phase 4. |
| Professional Development Academy | Roadmap | Phase 4 (to host Leading with CARE). |
| Accounts, roles, multi-tenancy, billing | Roadmap | Needs a server and database. Deliberately not faked in this free edition. |
| LMS integrations (LTI, OneRoster, QTI) | Roadmap | Not claimed until built and tested. |

## Known limitations
- Single-user, single-device. Accounts, role-based access, multi-tenancy, parent access, billing and leadership dashboards need a secure server and database (Phase 1 of the brief's backend work).
- No curriculum documents are bundled. Verified objectives must be entered or imported by a curriculum specialist with source and page.
- Template drafts are generic by design; subject-specific content comes from the teacher or an AI provider the teacher connects.
- AI model names change; the model field in Settings can be updated without a code change.
- Accessibility has been built to WCAG 2.2 AA practice but has not had independent assistive-technology testing.

## Next steps toward the full platform
1. Pilot with a small group of Jamaican teachers; collect usability and pedagogical feedback.
2. Load verified Jamaica NSC objectives (with Ministry permission) for one grade band.
3. Add a backend (e.g. Supabase free tier or institution hosting) for accounts, roles, sync and school dashboards, only once the pilot shows the workflow is valued.
