# Gradient Path — Working Memory

_Last verified: 2026-12-04 · against: HEAD 3c8bd6d (all deployed)_

Handoff only. Hard cap 15 lines below this one. Pointers, never restated content.

- **Hub**: `index.html` is generated from `generator/templates/index-base.html` (the whole page); `build_index.py` only refreshes MODULES/PATH/TOTAL and is idempotent (#27, fixed structurally 2026-12-04, `3c8bd6d`). Edit the template, never `index.html`
- **AIF-C01** all built by `node generator/cert/aif-c01/build.js`, all live: study page, topic reels, service map (#37), service reels (#38), question reels (#39, 187 reels, `134b91a`), podcast (#40, `fd158ad`/`c8ca4ea`). Narration: one `tts/script.json`, `narrate.py` deletes unlisted mp3s in `audio/aif-c01`
- **Open for AIF-C01**: real-phone check (lock-screen audio, headphone buttons), a person listening to the narration, fact-check of the 30 podcast examples and the question explanations, separate design review (#38–#41)
- **Practice surface**: brief done, `docs/practice-brief.md` ("The Ledger"); #25 Done (owner approved 2026-10-30). Next: settle #28, #29, then build via impeccable new-work (direction contract → code-led build → finish review). No code yet
- **Another session shares this checkout** (it pushed `c425592`, `54b9493` on 2026-10-30). Re-check `git log` before touching git → LEARNINGS.md
- **Next action**: owner picks: #28/#29 (practice surface) or the AIF-C01 open checks above.
- **Active**: #14 (open security item), #28, #29. #1 and #26 closed 2026-10-30 (first green deploy `c425592`). `docs/SECURITY.md` stays local (DECISIONS.md)
- **Blocker**: none. The deploy pipeline is proven green end to end (2026-10-30)
- Push to main = production deploy → docs/TOOLS.md
- **Any .html in the repo root is published** → docs/RULES.md § Publishing Boundary
- Never hand-edit `01-/03-/04-/05-/06-*.html`; **do** hand-edit `blind75nightlyreview.html` → docs/RULES.md
- Module identity, counts, build state → docs/ARCHITECTURE.md § Module Inventory
- `mod08` (SQL) validates at 23 cards but still has no `generator/mod08.py` — TASKS.md #7
