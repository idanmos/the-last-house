---
written: 2026-12-22
name: aaa-english-access
description: English layer and accessibility (v96); read before adding any on-screen text
---
- v96 (1797931580-a86c): English and accessibility.
- The code keeps Hebrew. lang.js (first script) translates page text, labels and canvas text from the dictionary lang_en.js, which loads only in English. Choice: localStorage house.lang, or ?lang=en|he.
- To add text: write it in Hebrew in the code, add the English to extra.json, run build.py. Both are in raw/game-source/v96/tools (they ran in a folder lang/ beside gnew/; check the paths in build.py).
- Code that reads text back from the page must use __src(el), which gives the original Hebrew. [data-keep] is never translated. window.__langMiss lists text with no English.
- access.js: settings card for language, contrast, captions (window.__caption), gentler fights (window.__easy), one-press run, key choice.
- play.js hints hide during a talk.
- Test: en.js W H phone lang walks the screens and lists leftover Hebrew. ent.js checks the whole dictionary.
- All 7 chapters finished by autopilot in English on v96, no errors. Device voices were not heard.
