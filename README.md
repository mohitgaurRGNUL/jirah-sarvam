# Jirah · जिरह

**[Open the reader](https://mohitgaurrgnul.github.io/jirah-sarvam/) · Read More Books · Sarvam Year-End Hackathon**

*The shopkeeper first asked for three paise.* Would you object?

Jirah asks you to read a page, put it away, and cross-examine a fallible narrator. A claim can be supported, contradicted or undecidable from the text. Miss a detail or admit you guessed and it comes back as a recall card. The card asks a clean question so you rehearse the correction.

## Play a round in a minute

1. Open the reader or download [index.html](./index.html) and open it in a browser. No login, installation or key is needed to practise.
2. Read the first page of *Eidgah*. Switch to हिन्दी to try it in Hindi. Choose **Cross-examine**. Try supporting the first claim to see how a mistake becomes a card.
3. Inspect the highlighted lines. For the second claim, consider whether a sale price alone establishes profit. Open the passage or dispute a verdict.
4. Visit **Cards**. Recall the answer, reveal it, then mark it again or remembered. Export CSV to take the deck with you. Return to the next page or choose *The Last Ferry* on the bookshelf.
5. Paste your own writing or import a UTF-8 text file. Practice generates exact-word challenges on-device. Live mode can ask interpretive questions about the current page.

## Live mode

The public site is a self-contained practice edition. It never requests an API key. Story challenges are hand-authored and text imports use a local rule. Live mode runs on your computer with a Sarvam account and network connection. No hosted proxy or shared key.

Use Node.js 22 or later. Download and unzip this repository. In that folder run the following in Bash. The key is hidden during input.

```bash
read -rsp "Sarvam API key " SARVAM_API_KEY
echo
export SARVAM_API_KEY
node server.mjs
# When finished, stop with Ctrl+C, then run
unset SARVAM_API_KEY
```

On Windows with PowerShell 7, use the following.

```powershell
$env:SARVAM_API_KEY = Read-Host "Sarvam API key" -MaskInput
try { node server.mjs } finally { Remove-Item Env:SARVAM_API_KEY }
```

Visit http://127.0.0.1:4173 and choose **Practice mode → Allow live requests**. Check [your credits](https://indus.sarvam.ai/key-management) before switching. Calls can consume API credits. You can run without a key to test practice mode. No npm dependencies.

| Product | Role in a live round |
| --- | --- |
| [Sarvam 105B](https://docs.sarvam.ai/api/token-factory/chat-completions) | Generates a claim, verdict, explanation, recall question and exact evidence via POST /v2/chat/completions. Optional feedback on a reader’s reasoning stays separate from scoring. |
| [Saaras v4](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe) | Transcribes a short spoken objection via POST /speech-to-text in codemix mode. Review the transcript and select a verdict before sending. |
| [Bulbul v4 Flash](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/rest-api) | Reads the passage, challenge or correction via POST /text-to-speech in Hindi or English. |

## Evidence and limits

Only the current page goes into a live round. The server rejects quotations missing from that page. Exact matching checks wording, not whether an inference is warranted. The model may still misinterpret a line. Review the context and use **Dispute this verdict** to withdraw an item. Practice checks your verdict, not the quality of free text. English and Hindi versions are available for the included stories. Live questions for imported text use English. Imports are limited to 30,000 characters and split into groups of up to four segments.

Cards and bookmarks use browser storage. A remembered card returns after 1, 3, 7 and then 14 days. “Again” makes it due today. Counts reflect reading actions, not proof of comprehension or measured learning gains.

Only use writing and recordings you are entitled to share. Live requests send the selected text, optional reasoning or a voice clip to Sarvam as needed. The local server does not log or save those requests. It binds to loopback only, checks the origin, limits body sizes and caps requests per server session. This is not a multi-user server. Clear individual readings or cards on shared devices. CSV exports include evidence.

## Verification

```bash
node --test test.mjs
```

Tests cover both languages, current-page evidence, incorrect and uncertain answers, review scheduling, storage, custom input, quote rejection, the three request formats, quota errors and local server restrictions. Provider responses in these tests are simulated. To verify live service independently, enable live mode, generate a claim, play it, record a brief reply, correct the transcript, submit your answer, and open the cited passage.

## Credits

The first story is a short bilingual retelling after Premchand’s *Eidgah*, with brief Hindi quotations from [Antara, chapter 1, printed p. 14](https://www.ncert.nic.in/textbook/pdf/khat101.pdf#page=4). Highlights refer to the displayed adaptation. *The Last Ferry* is an original example. The optional [retrieval practice](https://pubmed.ncbi.nlm.nih.gov/16507066/) and [corrective feedback](https://pubmed.ncbi.nlm.nih.gov/18491500/) references motivate the design. Neither study tested Jirah.

Solo entry by Mohit Gaur. Developed with substantial ChatGPT/Codex assistance in design, code, examples, testing, documentation and presentation.
