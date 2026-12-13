# ChatGrab commercial release candidate — December 13, 2026

Follow-up: `SHARE-CAPTURE-REPAIR-2026-12-13.md` supersedes the earlier unsupported-share result for the two real sources it exercises. Prior test results below remain historical evidence; paid release gates are unchanged.

## Decision

**HOLD paid launch. Ready for private staging review.** No live charge, production promotion, paid plan, new account, or customer membership was activated. Final production approval has not been requested or inferred.

The current candidate supports a narrow browser-local offer: reviewed text/file import, preserved source messages, library search and organization, source-linked saved manual reviews, and portable export/restore. Automatic ChatGPT access, universal Share capture, cloud accounts, future upgrades and lifetime hosting are not included in the proposed $19 one-time offer.

## Source reconciliation

- Assignment: `CHATGRAB-COMMERCIAL-LAUNCH-001`, exact inbox blob `2972ae3bbc220c003eee5d8f7d1c472ccfc37496`.
- Issues5 and8 and the November8 staging-only checkout work order were read. Current coordinator routing remains Atlas1.5W2; old Atlas1.4 labels are historical.
- Production baseline: `b63553d6e73b9bbefa38f0120d9c26b9f023aa85`, deployment `dpl_7zWnx3xhC5qWtzTGrKnDHHa3JdK2`, existing `chatgrab.app` alias.
- Checkout source reused: PR7 head `17438e65ddfbfed253205373e7d24eea69f4dfac`. Checkout modules were selectively ported onto the current main baseline, retaining current MCP, UI and storage improvements. Existing checkout history remains available; older reports are not fresh evidence.
- Commercial staging stays within the existing Vercel project and protected preview route. Only the checkout feature branch receives `FOUNDING_CHECKOUT_MODE=test`; production configuration is unchanged.

## Fresh checks

| Gate | Result | Evidence and limit |
|---|---|---|
| Root/API TypeScript and build | PASS | Current source; holding HTML remains identical to baseline |
| Node tests | PASS | 87 tests including exact payment/price/mode, origin, raw signature, replay, ownership, corrupt store and refund checks |
| Genuine authorized text import | PASS | One exact non-sensitive instruction from this conversation, reviewed and imported through UI; not a whole ChatGPT account export |
| Save/reload, source search, actual v2 backup download and fresh-browser restore | PASS | Actual browser storage and downloaded bytes; no positive route mocks |
| Conversation deletion and site-data erasure | PASS | Confirmed UI per-thread delete; browser-engine localStorage/IndexedDB erasure in disposable profile; not OS-settings UI automation |
| Review history, correction lineage, archives, search focus and XSS | PASS | 7 prototype groups using synthetic fixtures |
| Storage migration, quota, corruption, concurrent writes and restore atomicity | PASS | 15 storage groups using synthetic data and injected failures |
| Responsive pages | PASS | Workspace, offer, test checkout, privacy and terms at1440/1280/768/390/360/320; desktop Chromium/Linux, not native iOS/Android permissions |
| Stripe-hosted test purchase | PASS | Real sandbox-hosted checkout, exact $19 USD, server receipt and repeated verification; local application callback |
| Cross-browser receipt/benefit access | PASS | Another browser has no owned cookie and is denied; redirect alone is not payment proof |
| Lost checkout response | PASS | Actual provider session created, browser response deliberately dropped, retry returned the identical session without payment |
| Provider cancel/retry | PASS | Actual provider Back action, app cancellation state and same-session idempotent retry |
| Provider decline then success | PASS | Published Stripe decline card, displayed decline, corrected test card and successful server verification. First earlier run timed out; latest run passed, so no universal reliability claim |
| Test entitlement and gated benefit | PASS | Server reads Stripe test session, intent and charge; only active exact-price owned test payment obtains test-only text download |
| Independent-server access and full refund | PASS | Same paid test source read through a second stateless server; actual sandbox refund revokes benefit access. No new database was created |
| Local audit ledger | PASS | Durable local test records survive new instances; replay is idempotent; refund-before-grant and corrupt-file behavior tested. This filesystem adapter refuses Vercel and is not a production store |
| Provider webhook signature/fulfillment | PASS, synthetic local HTTP | Signed raw test events, restarted HTTP server, replay and refund tested. Actual provider webhook delivery is NOT configured/verified |
| Existing native MCP transport | PASS | Official SDK status/discovery and foreign-origin rejection against candidate |
| Actual authorized Share URL | FAIL / unsupported payload | Fresh ordinary request returned422 SHARE_PARSE_UNSUPPORTED with zero available messages; URL and content not published; no challenge or login bypass |
| Account/tenant separation | NOT AVAILABLE / outside offer | Guest browser contexts are isolated, not accounts. Experimental cloud initialization now requires an explicit opt-in flag because tenant/asset boundaries are not release-verified |
| Customer license, recovery and delivery | NOT READY | Test benefit is explicitly not a real founding-member license. Production deliverable and ownership/recovery process require approval and verification |
| Live merchant account | NOT VERIFIED | Current actual hosted test UI identifies an unclaimed sandbox. No account claiming, live-key setup or paid activation performed |
| Commercial terms, refund policy and support | DRAFT / approval required | Existing proposed one-time scope and14-day draft retained; private commercial support channel, tax treatment and final policy review unresolved |
| Native ChatGPT panel/current-thread capture | NOT VERIFIED / not launch dependency | Existing connection remains separate. No private thread access or native approval claimed |

## Corrections made

- Offer and policy workspace links now open `/workspace` instead of the public holding screen.
- Privacy text explains separate review/file retention, site-data deletion, staging provider transfers and the test-only entitlement boundary.
- Cloud accounts stay disabled by default pending explicit tenant/asset verification; current candidate does not sell account isolation or cloud sync.
- A separate preparation request stores the browser retry cookie before provider session creation. Checkout fails closed without that cookie; normal UI retries retain the provider idempotency key even if the later checkout response is lost.
- Server-derived test access checks actual Stripe paid/refund records on each gated request and fails closed. Test-only download never grants a real membership.
- Optional local fulfillment audit uses immutable files, source checks, browser hashes and test-only events. Storage failure produces a retryable503 rather than a false receipt.
- Current Stripe iframe selectors replace the obsolete November top-level form selectors. No CAPTCHA or authentication bypass was attempted.

## One final approval decision

**Recommendation: HOLD production and live payments.** Review this private candidate first. Close the customer-license/delivery/recovery and commercial-support/policy gates, reconcile the intended live merchant account securely, and obtain final explicit production approval. The source currently rejects live keys and production checkout; an approval is not itself a configuration or deployment.

Atlas can handle the offer/delivery/support/refund review through Chat and coordinate Docket without new paid services. Crew Console, worker activation and native plugin approval are not prerequisites for this narrowed offer.

## Verification boundaries and rollback

Evidence JSON and two curated screenshots are in `docs/evidence/2026-12-13-commercial/`. Synthetic test evidence is labeled. No private transcript, cardholder information or API secret is included. The published test card is dummy sandbox data; Link enrollment was unchecked.

Existing test credentials were used server-side from an ignored, protected local file; no new provider credentials were created. The built client was scanned for the actual test secret and contained none. No credentials are stored in Git.

Do not merge or promote this candidate. Rollback is to disable/remove the branch-only test-mode flag or remove its preview. Production requires no rollback because its source, alias, storage and payment mode are preserved. Local test-ledger files are disposable synthetic/Stripe sandbox audit data; downloaded user backups are not touched.
