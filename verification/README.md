# ChatGrab Verification Module

Generate small synthetic sources, exercise real source modules, and keep an inspectable evidence report. No API keys, paid inference or production data. Outputs are local evidence, not public website assets.

Run `npm run verify:continuity`. The command prints a unique output directory and produces:

- `synthetic-100-chats.json`: importable conversation library with distant connections, changed deadlines, unsupported completion claims and distractors.
- `review-context.json` and `chatgpt-request.txt`: real bounded review packet and manual handoff request.
- `answer-key.json`: separate known-answer rubric. Keep it out of a blind evaluation request.
- `report.json` and `report.html`: PASS/FAIL local checks and explicit unverified outcomes.

Use `-- --out /path/to/new-run` to choose a directory. Existing source packets cannot be overwritten. Supply an actual ChatGPT JSON response with `npm run verify:continuity -- --out /path/to/original-run --response /path/to/response.json`. This uses the original packet, never generates a different random ID. It validates quotations and source binding and writes `actual-ai-review-check.json`; semantic quality and provider identity remain unverified. A response check does not retrospectively change the original run report.

## What runs

100-chat exact import/roundtrip, explicit distant-thread selection, source quote validation, negative tests for fabricated evidence and wrong packets, selection limits without silent truncation, collision protection, and a trusted authored toy code-combination test comparing naive replay (7) with ID-deduplicated replay (5).

The toy example is a real executed mechanism test, **not** an implemented ChatGrab queue feature, AI-generated code execution, or proof of production durability.

## Next experimental gates

1. Submit the actual generated request through your ChatGPT subscription. Preserve the unedited answer, validate the original packet/quotes, then independently score connection quality, false claims and chronology against the separate rubric.
2. Ask the same what/why/when/how questions in fresh conversations with and without a reviewed packet. Record both responses; do not infer benefit from the existence of a packet.
3. A proposed product feature needs its own implementation and behavioral tests before becoming a verified capability.

## Automation

`continuity-verification.yml` runs on relevant PR changes and manual GitHub dispatch, uploading synthetic evidence. It has read-only repository permissions and no deployment or sender secrets. This is unattended **test execution**, not a mechanism for waking Codex or proof a separate worker received an assignment. No scheduler ping, original send retry, production change, or inference service is activated.

## Evidence boundaries

EXISTS → WIRED → EXERCISED → VERIFIED applies separately to import, selection, AI response, semantic conclusions, browser recovery and autonomous delivery. An HTML green result does not collapse those stages. Full browser storage/recovery and live deployment verification remain separate acceptance checks.
