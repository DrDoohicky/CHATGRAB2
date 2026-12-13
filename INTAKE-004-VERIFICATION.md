# ChatGrab intake and navigation verification — December 13, 2026

Follow-up: `SHARE-CAPTURE-REPAIR-2026-12-13.md` supersedes the earlier unsupported-share result for the two real sources it exercises. Prior test results below remain historical evidence; paid release gates are unchanged.

Assignment: NEXUS-CHATGRAB-INTUITIVE-INTAKE-004 and its visual supplement. Existing PR7 and approved ChatGrab artwork retained. Private preview only; production, payments and analytics unchanged.

## Implemented

- Three distinct choices: share link, copied text, conversation file. Only the selected input appears. Clipboard failure leaves a manual paste path.
- Capture → Review → Save is informational. Reviewed imports still require explicit approval before saving. A failed share retrieval saves nothing; its valid source URL stays with a manual-text fallback.
- After saving: Analyze, Library, Export and Reintegrate actions. Library import now opens conversation import rather than Artifacts.
- Older AI review, Context Map and Context helper entry points open the working manual-review flow rather than invoking disconnected AI services. Context Map reading groups no longer claim to have discovered topics, decisions or completed milestones.
- Removed the obsolete /plugins external destination in favor of the current ChatGPT entry page.
- Nineteen retired archive URLs returned 404/410. Their Open archived app buttons are now disabled; dates, source references, original URLs and previous access checks remain preserved.

## Fresh results

| Check | Result |
|---|---|
| Every hamburger destination | 78 cases passed: 13 destinations × fresh/populated library × 320/390/1440 widths |
| Navigation behavior | Direct URL/reload, back/forward where applicable, drawer open/close, overlay, Escape, focus return and containment passed |
| Internal links and anchors | 14 destinations returned expected content types; rendered anchors resolved |
| Static resources | 36 image/script/style/media resources returned non-HTML asset responses |
| Tour video | Valid video metadata/duration loaded; full playback not exercised |
| Manual analysis | Source-specific request, consent gate, denied-clipboard fallback, pasted response save/reload passed |
| Legacy analysis controls | Three entry points open manual analysis; no automatic AI request |
| Unsupported-share boundary | Injected 422 visibly fails, no partial save, supplied URL retained; not a real-provider success claim |
| Original source/review regressions | 7 browser acceptance groups passed, including source citations, history, XSS, quotas, comparisons and real backup/restore |
| Commercial/local regressions | 9 browser groups passed, including genuine authorized instruction import and six-width page checks |
| Node tests / TypeScript / build | 87 tests passed; root/API TypeScript and preview build passed |
| Retired archive controls | 19 broken launch actions removed; history details still work |

Destinations tested separately: Capture, Workspace, Library, Chat Analysis, Reintegrate, Artifacts, Export, Take the Tour, Crew bridge, Version history, ChatGPT plugin, Visual guide and Settings.

## Boundaries and remaining gates

These are real local Chromium tests using the built application. Fresh/populated libraries are synthetic except for one exact, nonsensitive instruction authorized in this conversation. AI answers are explicitly labeled test responses. No live ChatGPT/Gemini answer or native plugin capture was exercised.

The previously exercised authorized real share payload remains unsupported (422); this release improves its safe fallback and does not claim that universal share capture has been fixed. The public provider can change page formats.

Hosted authenticated acceptance and physical Android behavior remain unverified. Existing Vercel sign-in protection remains in place. External source references may require repository access; no assertion that every external destination is publicly accessible. Ordinary HTTP checks of 25 external endpoints found the 19 retired archives, which were corrected above. No protection bypass was used.

PWA/Android share-target feasibility: a manifest, scoped service worker, explicit install UX and reviewed share intake need a separate bounded implementation and mobile test. No background capture, device installation or new permission was added.

Paid launch still requires a defined customer deliverable/license/recovery process, final support/refund terms and intended merchant verification. The sandbox payment evidence from the earlier candidate remains separate; no new charge was made for this intake work.

Test-harness corrections: blob downloads were initially treated as network URLs; two later assertions used an outdated button label or a non-rendered field. Those harness errors were corrected and the final runs passed. Failures were not treated as product acceptance.

Evidence: docs/evidence/2026-12-13-intake-004/; executable checks: scripts/intake-navigation-acceptance.mjs and scripts/intake-resource-acceptance.mjs.
