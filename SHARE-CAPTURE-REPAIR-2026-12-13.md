# ChatGrab public-share capture repair — December 13, 2026

## Result

Two real, previously authorized public links now pass the full built-application browser flow: a Codex shared thread (/s/cx_…) with 44 user/assistant messages, and a regular ChatGPT share (/share/…) with 4 messages. These are actual unauthenticated provider responses, not mocked successes. Private URLs, titles, transcripts and downloaded user backups are excluded from this report and Git.

## What was repaired

1. The main input accepted only /share/ links despite the backend recognizing /s/cx_. It now uses the same strict HTTPS host/path classifier as the server, rejecting private /s/t_ links and deceptive hosts.
2. Codex shared-thread HTML is a public viewer shell. The official viewer loads a share-scoped public snapshot separately. After recognizing that shell and a valid cx identifier, ChatGrab reads that exact unauthenticated public resource. No cookies, sign-in credential, hidden/private conversation endpoint or challenge bypass is used. Snapshot redirects are never followed.
3. All 12 user and 32 assistant messages retain text, role and order. The snapshot has 11 turns and 54 total items. Its 10 additional published activity records (file changes/reasoning summaries) remain in the byte-exact original JSON, with SHA-256 fingerprint and a download in the workspace. They are not relabeled as conversation messages or presented as hidden reasoning.
4. Because this snapshot provides no original message IDs or original dates, IDs explicitly use zero-based turn/item source positions. No provider ID, model or creation date is invented. Multiple text parts have a disclosed separator; original parts remain in the JSON.
5. Changed snapshot activity is kept as a new capture even when conversation text is unchanged. Snapshot metadata survives reviewed import, reload, backup download and restoration. Malformed or oversized attached snapshots are rejected.

## Fresh verification

| Check | Result |
|---|---|
| Real Codex capture in browser | PASS — HTTP200, 44 messages |
| Real regular ChatGPT capture in browser | PASS — HTTP200, 4 messages |
| Independent original-source comparison | PASS — all message roles/order/text; regular provided IDs; Codex original snapshot bytes and SHA-256 |
| Review before save | PASS — no library write before review and confirmation |
| Reload and real backup download | PASS for both sources |
| Restore downloaded backup in fresh browser | PASS for both sources, including exact Codex snapshot |
| Source/review regression browser groups | 7 passed |
| Automated tests | 92 passed |
| Root/API TypeScript and preview build | PASS |
| Snapshot failure/security tests | PASS — unsupported schema/content, malformed messages, 403/404, redirect refusal, size limit and credential-free public requests |

## Limits

This proves the two exercised source formats, not every historical share or unavailable/private conversation. Images, linked files and original attachments are not downloaded. Some public formats can still change or fail; failures remain visible and save no partial transcript. Direct in-app AI analysis and native private-chat capture are separate, unchanged milestones.

Local built Chromium at phone width was exercised against the actual public provider. Physical Android and authenticated hosted acceptance are distinct and must not be inferred from local results. The private preview remains protected.

No production deployment, charge, paid activation, analytics, new provider key or account-permission change was made. Existing commercial release gates remain.

Evidence: docs/evidence/2026-12-13-share-capture/. Reproducible tests: test/codex-public-share.test.ts and scripts/share-live-acceptance.mjs. The real-source runner requires authorized URL/expected-source files in ignored private evidence; none are supplied in Git.
