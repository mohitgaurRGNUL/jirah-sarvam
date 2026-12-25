# Jirah · जिरह

**Cross-examine the narrator.** Reader edition 2.0 by Mohit Gaur.

## Open the working demo

[Open Jirah in your browser](https://mohitgaurrgnul.github.io/jirah-sarvam/) or save `index.html` for local reading. The complete reader is bundled into one file. No account, API key or installation is needed for reading and spaced review. The public app runs local tools and offers optional device AI on supported browsers. It never sends a request to Sarvam. The optional Sarvam integration lives in `server.mjs` and is disabled without server configuration.

Use the same browser profile and file location to resume. Some browsers restrict local file storage or speech. If needed, serve the app locally with the included server. Browsers keep separate libraries for different origins. Use **Settings → Back up** before you change device, address, browser or file location. Restore the JSON on the new copy. Restoring replaces that copy's library after confirmation. Treat exported files as private. They include imported text.

### A two-minute walkthrough

1. The first page of *The Hound of the Baskervilles* opens at breakfast. The edition contains all 15 chapters, 59,018 words by whitespace count, split into 327 reading pages. The entire story is in the reader.
2. Select “silver band” with the mouse or a long press. Save a colour, add a note, make a card, hear the selection or start narration from that paragraph. Tap a highlight to edit it. **Notebook** takes you back to the exact paragraph. Overlapping selections stay in the notebook and the newest colour is shown on top.
3. Choose **Cross-examine**. The first claim says Holmes picked up the stick first. Choose **Object** and mark **I’m guessing**. Check the passage. Watson picked it up. Guessing saves a card even with a correct answer. An incorrect choice also saves a card. Dispute a questionable verdict to withdraw the current exercise and its newly created card.
4. Go to **Review → Start review**. Try to recall the answer before revealing it. Grade honestly. Revisit at the due date shown. Each card has its own schedule. Undo is available for the most recent grade in that session.
5. On a later page try **Review → Make a study set**. Preview and select up to 12 prompts sampled from the current chapter or book through the current page. It proposes new prompts, avoids identical cards on the same page and attaches the original evidence.
6. **Ask** searches through your current page. Try “What was on the silver band?” in the opening scene. Local mode retrieves source paragraphs with BM25 keyword ranking and picks representative sentences using TextRank. A passage match alone does not establish an answer. The ordinary magnifying glass searches the entire book and can reveal later events.

### Reading and audio

- Use the contents rail, page counter, arrows and bookmarks to move. **Aa** changes type, size, line height, line width, letter spacing and theme. The target control shows daily page goals and a week of activity.
- **Listen** follows paragraphs across pages and chapters. Change the voice or speed from 0.5× to 3×, skip a paragraph, pause or stop. Pausing and changing voices restart the current short speech segment on resume. Tap the timer to cycle through 10, 20, 30, 60 minutes and off. Dialogs stop playback.
- The browser handles normal narration in all modes. Install suitable speech voices in your operating system for English or Hindi. For sensitive material enable **Settings → Only allow device voices for browser narration** first. Otherwise the browser may use an online voice. Some mobile browsers suspend speech when locked or in the background. Browser and operating system voice availability and quality vary.
- Shortcuts include the left and right arrows, F for focus, Ctrl/Command K to find, Escape to close, Space to reveal a review card and 0–5 to grade.
- **Library → Add a book** accepts pasted text, UTF-8 TXT and Markdown, ordinary DRM-free EPUB, DOCX and selectable-text PDF. Use # headings for pasted chapters. Maximum 32 MB, four million extracted characters, 3,000 sections and 2,000 PDF pages. Book archives have additional size limits. Use text exports for unusual XML or layout. This is a reflowed text reader. Images, original typesetting, OCR, fixed layouts, complex footnote structures, password unlock and DRM are outside this edition. PDF order can vary with columns and encoding. Only import material you have permission to process.
- Progress, marks and schedules use IndexedDB or browser local storage when available. There is no cross-device sync. If local storage fails, export before closing. **Notebook** exports plain text. **Review** exports CSV. Only the JSON backup preserves the entire library and scheduling state.

## How spaced repetition works

The reader implements [SuperMemo SM-2](https://super-memory.org/english/ol/sm2.htm) with an explicit same-day correction policy. Each card starts with ease 2.50, zero successes and an immediate due date. The grades are Blank (0), Missed (1), Almost (2), Hard (3), Good (4), Easy (5).

- On a successful scheduled review, 3–5, use 1 day, then 6 days, then the ceiling of the previous interval multiplied by the existing ease. A run of Good gives 1, 6, 15 and 38 days.
- For each scheduled grade q, update ease by `0.1 − (5 − q) × (0.08 + (5 − q) × 0.02)` with a minimum of 1.30. Below 3, reset the success count and schedule the next day.
- Any grade below 4 also puts the card at the back of the current session. Retrying on the same day clears that flag at 4 or 5, without a second ease or interval change. An unfinished retry stays due. Scheduling uses local calendar days.
- Word-recall questions are generated from the actual text. The novel also has 17 prepared claims across all 15 chapter openings. The shorter bilingual stories use their own prepared evidence exercises. Personal text supports word recall, selection cards, study sets and optional generated claims.

## How AI reaches readers

| Mode | What runs | Credentials and cost |
| --- | --- | --- |
| Local tools, default | Reading, highlighting, search, key sentences, quizzes, spaced review and the browser's speech service | No Sarvam traffic. Online system voices may use their own provider. |
| On-device AI | Optional English question answering and new claims with quotes through the [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api) | No API key. Availability depends on browser, platform and hardware. When offered, explicitly agree to the separate model download before it starts. |
| Sarvam | Server-assisted answers and questions, coaching, spoken quiz answers and audio for quiz claims | The operator needs [Sarvam API access](https://docs.sarvam.ai/api-reference/authentication). Charges may accrue to the operator. Disabled by default and never configured in the static HTML. |

**Settings** shows what is available. AI choices apply to the session. A supported browser on localhost or HTTPS may offer device AI even if a file preview cannot. On-device generation is intended for English. Any generated interpretation can be wrong. Jirah verifies the supplied quotations for generated questions and passage answers by exact text matching. That establishes the source wording only. The reader must judge whether it supports the conclusion.

Sarvam 105B receives the candidate paragraphs and question for Ask, the current page for a new claim, or the page, claim and typed reasoning for coaching. Quizzes score the selected choice. Text coaching is optional and does not decide the score. Saaras v4 receives a short recording when the reader chooses to speak a quiz answer. Review and edit its transcription before grading. Bulbul v4 Flash receives the quiz claim or explanation when that audio is requested in Sarvam mode. Ordinary whole-book narration uses the browser to avoid an API request for every paragraph. Only use remote features with text and recordings you agree to share. Local and browser AI modes do not call the Sarvam endpoints.

### Optional local server

Use Node.js 22 or later. There is no package installation. In this directory run `node server.mjs` and open `http://127.0.0.1:4173`. Without a key the reader remains usable in local mode. To activate cloud features, configure **SARVAM_API_KEY** only in the server process environment using a private secret manager or hidden prompt, then start the server. Do not ship a .env file, put secrets in HTML or commit credentials. The server does not automatically load .env. No credentials are bundled.

One local example for Bash, if you choose to enable Sarvam and accept the cost, is below. The key is read without echo and cleared from the shell after the server exits.

```bash
read -r -s -p 'Sarvam key (hidden) ' SARVAM_API_KEY
printf '\n'
export SARVAM_API_KEY
node server.mjs
unset SARVAM_API_KEY
```

In PowerShell 7, use a hidden prompt and remove the process variable after use.

```powershell
$env:SARVAM_API_KEY = Read-Host -Prompt 'Sarvam key' -MaskInput
try { node server.mjs } finally { Remove-Item Env:SARVAM_API_KEY }
```

### Optional invite-only pilot

No deployment or account is included. Static hosting alone can serve the full keyless reader. To share Sarvam with a small invited group, use one controlled HTTPS deployment of the server behind a reverse proxy on the same machine.

1. Set `JIRAH_ORIGIN` to the exact HTTPS origin without a trailing slash and `JIRAH_INVITE` to a separate random 24–128 character secret using letters, digits, underscores or hyphens. Set `SARVAM_API_KEY` through the hosting provider's server secret settings. Keep all three out of source control. Run `node server.mjs`. Do not expose the loopback port directly.
2. Configure the proxy to accept HTTPS for that origin, preserve the original Host and Authorization headers, replace X-Forwarded-Proto with https and forward to 127.0.0.1 on PORT (default 4173). Disable credential and request-body logging. Limit requests and enforce a provider spending cap before giving access. Never proxy the localhost-only configuration to the internet.
3. Invited visitors use the username `reader` and the separate invite password at the browser prompt. They can enable Sarvam in Settings. They never need the provider key. Use separate browser profiles on shared devices. Browser HTTP authentication can remain cached until the browser session ends.
4. The server limits each process to three concurrent and 50 attempted API calls until restart. Enforce billing limits separately with the provider. The included shared invitation is intended for a small pilot. A public rollout still needs individual authentication, durable usage quotas, deployment-specific review, monitoring, a privacy policy and actual hardware and accessibility testing.

## Source and verification

- The reader source is inside `index.html`, with the application logic in the last script. `node --test test.mjs` runs the included checks with Node built-ins. Network integration tests use local loopback and simulated provider responses. No real credentials are used.
- The release check covered source continuity, all 327 pages, evidence, scheduling, escapes, local storage, imports, UI flows and simulated speech control. PDF extraction was tested on a two-page text fixture in Node. Browser PDF loading uses an embedded PDF.js worker and requires a recent browser. Authenticated Sarvam, real Gemini Nano output, audible speech, microphone quality, production HTTPS and physical phone compatibility have not been verified.
- Reader 2.0 uses a separate browser data store. It does not automatically migrate reading data from version 1.

## Credits

The novel is Arthur Conan Doyle’s *The Hound of the Baskervilles* (1902), based on the [Project Gutenberg edition 2852](https://www.gutenberg.org/ebooks/2852), with normalised spacing and reflowed chapters. The short Hindi and English retellings of *Eidgah* follow Premchand’s story, with the [NCERT Antara text](https://www.ncert.nic.in/textbook/pdf/khat101.pdf) as reference. *The Last Ferry* is an original bilingual exercise.

ChatGPT and Codex substantially assisted with product design, programming, examples, tests, documentation and demo preparation. Fonts are DM Sans, Lora and Eczar. Bundled third-party components include Lucide icons, the pako inflater and PDF.js 5.6.205. Licence texts are embedded in the reader’s About panel.
