# ChatGrab governed-continuity capability evidence

Source: test/governed-continuity-capabilities.test.ts; src/lib/importConversations.ts; src/lib/ai-review.ts. Scope: local source, synthetic fixtures; not a live ChatGPT inference test.

| Capability | Evidence state | What the evidence establishes |
| --- | --- | --- |
| Preserve 100 supported text chats | VERIFIED in parser/JSON roundtrip | Exact message strings, order, roles, recorded timestamps, distinct thread identities and unchanged input. Does not establish capture of any arbitrary private chat window or all media. |
| Select distant threads together | VERIFIED in review-packet builder | Chats 1 and 100 enter one packet with exact selected text and source IDs; unselected source text excluded. |
| Return source-linked interpretation | VERIFIED structural validation only | A synthetic authored finding cites both originals; altered quotes and mismatched source packets rejected. Does not prove an AI discovered the relationship, that citations entail the claim, or that combined code runs. |
| Review limits | VERIFIED rejection | 100 selected messages rejected rather than silently truncated. Current packet: 1–40 messages, 60,000 characters, 12,000 per message. |
| Portable recovery | Previously exercised local browser UI | Downloaded complete backup restored in clean browser and persisted after reload. This turn's JSON parser roundtrip is additional evidence, not a new full-browser restore test. |
| Autonomous connection discovery | PROPOSAL / NOT VERIFIED | Need external ChatGPT review of known-answer and distractor corpora, with exact source checks and human scoring. |
| Better reintegration outcomes | PROPOSAL / NOT VERIFIED | Need fresh conversations with/without the same reviewed source packet, identical grounded questions and scored what/why/when/how answers. |
| Combined-code benefit | PROPOSAL / NOT VERIFIED | Proposed mechanism needs executable integration tests and a baseline, beyond a source quotation. |

## Next practical experiments

1. Use an authorized corpus with known connections, contradictions and unrelated distractors. Prepare the same bounded source selections in ChatGrab. A human uses their ChatGPT subscription to submit the packet; preserve the exact request and response. Score source fidelity, false connections and usefulness. Do not present synthetic authored responses as AI results.
2. Compare a fresh ChatGPT conversation with and without a reviewed packet using identical questions about decisions, reasons, dates and changed requirements. Preserve both replies and assess against original evidence.
3. For a proposed code combination, execute the combined mechanism against meaningful behavioral tests and compare to each original mechanism. Only then report a demonstrated implementation benefit.

No paid inference, credentials or private sources are needed for the implemented synthetic tests. No new API integration was activated.
