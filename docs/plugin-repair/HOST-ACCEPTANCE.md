# ChatGrab in-chat plugin repair — acceptance boundaries

## Reproduced root cause

The installed plugin URL is `https://chatgrab.app/api/mcp`. The domain points to `dpl_ANgbnr3jv5ctwW7mJzsUJRPARqEK`, whose complete source inventory is only `src/index.html` and `src/vercel.json`. Its catch-all rewrite returns the holding HTML for every path. Actual installed status invocation and HTTP GET both returned HTTP200 text/html. This is not a user permission problem and not a working MCP endpoint.

The candidate is PR32, `codex/plugin-transport-panel-dec10`. Production remains untouched. Its build retains the public holding page byte-for-byte at root, saves the built workspace separately at `/workspace`, and deploys the repository's actual API functions. A rewrite-only first candidate did not preserve root in preview; explicit build output now enforces that invariant.

## Host integration

Reference: OpenAI `mcp-extensions` spec blob `b976cc89855ce0adc28169276a0cc419523ffff4`, thread/global entrypoints and display metadata; patterns blob `7b3ee4ee5ea817058e938ee15d3bb6866dca5abc`.

The same app's `open_chatgrab_panel` registers global and per-thread entrypoints and a self-contained MCP App resource. The host owns inline/fullscreen navigation and controls. This is a supported registration, not proof a user's ChatGPT client rendered the panel. Automatic sidebar opening, arbitrary DOM access, current conversation URL retrieval and private-history/library grants are not established.

The panel needs no external logo/script requests: approved logo and bundled client are embedded in the MCP resource. Source input is explicit. Model requests require user consent; returned reviews are source-hash/request-bound and require human review before export. Captured-source download is available separately from review download.

## Share-link capture

`capture_shared_conversation` accepts only supplied HTTPS ChatGPT `/share/` or `/s/cx_` links. It does not create a public share link. It reuses bounded redirects, time/body limits and nonexecuting JSON parsing. Recognition of cx URLs does not establish supported transcript payload or accessibility.

The capture receipt fingerprints the returned JSON and includes a stable source/messages identity. It is not a proof of complete capture or a saved authenticated workspace record. Available source IDs are retained; legacy missing IDs receive disclosed local fallbacks. Attachments are not downloaded. Failed retrieval/unsupported payload returns no success receipt.

The previously authorized real cx link was tested read-only. The workspace required Node's configured environment proxy; initial direct networking failed locally and was not treated as upstream rejection. Through the proxy the page opened but supplied no recognized transcript payload, so capture returned `SHARE_PARSE_UNSUPPORTED`, no source saved. URL, transcript and user tokens are omitted from evidence. Do not call this real capture acceptance a pass or use copied text as the normal solution.

## Required real-host acceptance before closure

1. Review exact candidate, holding-page hash and staged deployment; no public alias promotion is implied by engineering delivery.
2. Make the reviewed MCP route reachable to the existing plugin under appropriate deployment authority. Do not bypass deployment protection, add a duplicate plugin, or expose private transcripts as a workaround.
3. Refresh/discover tools in the existing ChatGPT plugin. Exercise actual status, open-panel invocation, global/thread navigation and host rendering; record actual tool calls and observed host behavior.
4. Use an authorized accessible test Share source. Confirm exact available turns/order/IDs against that source, limitations, source receipt and real JSON download. Verify invalid/private/expired/blocked/partial and repeat requests.
5. Confirm the downloaded capture reopens through ChatGrab; any claim of automatic save into an authenticated private workspace requires a separately verified account/storage path. Current candidate does not provide it.
6. Return independently inspectable evidence to Atlas and David. Keep protocol harness, live server, actual ChatGPT host, source completeness and worker execution states separate.

No new credentials, access policy changes, payment activation, production release or creation of a share link occurred in this repair.
