# Security and privacy

- Static site: no server, database, accounts or API keys in the code.
- Data lives only in the user's browser (localStorage). Anyone with access to that browser profile can read it, so do not use shared computers for identifiable learner data, and use initials or codes.
- Content-Security-Policy: scripts and styles from this site only; outside connections allowed only to api.anthropic.com, api.openai.com and generativelanguage.googleapis.com, and only when the teacher connects their own key.
- All user text is HTML-escaped before display.
- The optional AI key is held in sessionStorage (cleared when the tab closes) unless the teacher ticks "remember on this device".
- Prompts never include learner names or scores.

Before any deployment involving minors' identifiable data, obtain qualified legal and child-safeguarding review under Jamaica's Data Protection Act 2020 and the law of each deployment jurisdiction.

Report a vulnerability to rohanjowallah@gmail.com.
