# Test plan — branch `lani-validation-bugs`

Derived from the committed diff vs `main`:
- **Frontend** (`gtv-frontend`, branch `lani-validation-bugs`): commits `902a919`
  "bug fixes and telemetry" and `00de10e` "bug fixes from initial audit"
  (~40 files, +1700).
- **Backend** (`gtv-backend`): commit `f3dff40` "stripe safegaurds, risk
  management, config work" — the destination-charge overhaul, dispute Slack
  alerts, 7-day payout delay, debit_negative_balances safety net.

> Scope note: this covers **committed** work only. The admin "delete user by
> username" dashboard feature, the ContributeWidget inline fee breakdown, and
> the shared `processingFeeSurchargeCents` util are currently **uncommitted** —
> see the "Uncommitted scope" callout at the bottom of this file.

The theme of the branch is (1) a new signup→onboarding flow with auto-generated
usernames, (2) a 3-state resumable video upload pipeline, (3) an analytics
funnel laid end-to-end, plus (4) a Funnels dashboard tab, global error boundary,
and misc fixes. Most "telemetry" items are non-blocking polish — the
**bold** items below are the ones that break user-facing flows if wrong.

---

## P0 — smoke tests (do these first)
- [ ] **Whitelisted signup** → lands on `/onboarding`; **non-whitelisted signup** → lands on `/`.
- [ ] **New user always ends up with a username** (auto-generated `<emailprefix>_<6hex>`), even if they skip every step.
- [ ] **Upload a video end-to-end**: uploading → processing → success, episode appears without manual refresh.
- [ ] **Buy a paid episode** (logged-in and guest) → Stripe → access granted on return.
- [ ] **Dashboard** loads behind the password; new **Funnels** tab renders without crashing.

---

## 1. Auth, signup & onboarding

### Signup routing & username seeding
- [ ] Whitelisted + email-confirmation **disabled** → immediate session, routed to `/onboarding`, default username set.
- [ ] Non-whitelisted + confirmation disabled → routed to `/`, default username still set.
- [ ] Email-confirmation **enabled**: confirmation page CTA reads "Set up your filmmaker tools" → `/onboarding` for whitelisted, "Complete my profile" → `/profile` otherwise.
- [ ] Whitelist check throws → **graceful fallback** (route to `/` or `/profile`, no crash/modal).
- [ ] No duplicate profile rows when `signUp` and the `SIGNED_IN` listener both fire (dedup) — no 409s.
- [ ] Profile row exists before the redirect lands (no "profile not found" on `/onboarding`).
- [ ] Private-browsing / localStorage unavailable → no crash; username still saved server-side.

### Onboarding wizard (new `/onboarding`)
- [ ] Access control: non-whitelisted → redirected to `/`; logged-out → `/sign-in`.
- [ ] Stripe step: first-time shows "Connect Stripe"; partial shows "Continue Stripe setup" + unfinished warning; already-complete **auto-advances** to profile step.
- [ ] Return from Stripe (`?stripe_return=1`) shows "Confirming…" then advances; Stripe API error shows "temporarily unavailable" and re-enables retry.
- [ ] Skip-Stripe modal warns about losing paywall/crowdfunding; "Skip anyway" advances, "Stay" cancels.
- [ ] Profile step pre-fills the auto-generated handle with the "we auto-generated…" hint; empty/whitespace blocked with "Please enter a username."; save → `/studio`.
- [ ] Skip profile → `/studio` without saving; `?step=profile` deep-link starts on the profile step.

### Profile page
- [ ] Auto-generated username → banner shown + inline edit form pre-filled; after saving a custom name the **localStorage flag clears**, banner/edit-form gone on refresh.
- [ ] Custom username already set → no banner, read-only display, no onboarding modal on repeat visits.
- [ ] Onboarding nudge modal now triggers on **auto-generated OR missing** username + active work (previously missing-only).

### Auth analytics (non-blocking)
- [ ] `signup_started` fires once on first field focus; `signup_completed` + legacy `user_signup` on success; `signup_failed`/`signin_failed` on error with endpoint; `ensure_profile_failed` if seeding fails.

---

## 2. Video upload & playback

### 3-state pipeline (uploading → processing → success)
- [ ] Web create page: indicator goes Uploading %→ "Finalising episode…" → "Processing your video…" → toast "Your video is ready to play!" + episode appears (query invalidated).
- [ ] Mobile: "⏳ Uploading…" → "🎞️ Processing video (encoding)…" → "✓ ready"; navigating away and back preserves state.
- [ ] **Publish while still uploading**: episode publishes immediately; success copy explains viewers see a processing message; indicator continues through processing.

### Resumable upload on credential expiry (key fix)
- [ ] On a 401/403/expired-signature mid-upload, client refreshes Bunny credentials and **resumes from the current byte offset** (not a restart). Log: "refreshing Bunny credentials and resuming".
- [ ] Only **one** refresh attempt — repeated auth failures go to `error`, no infinite loop.
- [ ] Non-auth network drop → tus auto-retry kicks in (no credential refresh); unrecoverable → `error` state.

### Encoding status polling
- [ ] Web polls every ~10s, **caps at ~90 attempts (~15 min)** then clears the sticky indicator (no error toast).
- [ ] Mobile polls while `processing`, stops on unmount, resumes on return.
- [ ] Backend reports `failed` → red "Video processing failed. Try re-uploading from Studio."
- [ ] Transient poll errors are swallowed (console warn only), polling continues.

### Playback & player
- [ ] Video name in Bunny library = **episode title** (timestamp fallback only when title empty).
- [ ] `episode_stream_started` fires once when playback actually starts (HLS `playing`), re-fires when src changes (next episode), not on seek.
- [ ] Player modal **close button is top-left** and never overlaps native controls (PiP/AirPlay/volume).
- [ ] Concurrent uploads: starting a 2nd upload stops the stale one's polling (generation guard).

---

## 3. Payments, checkout & fundraise

### Checkout
- [ ] Logged-in buy: `checkout_started` → `checkout_redirected` → Stripe; access on return.
- [ ] **Guest buy**: returns to series page with `?purchase_success=1&guest=1`; `payment_completed` + `subscription_start` fire **with is_guest=true**; success params stripped from URL; `gtv_guest_checkout_id` cleared.
- [ ] Logged-in success at `/checkout/success` fires both events with is_guest=false.
- [ ] Creator without Stripe → "Creator has not connected Stripe"; `checkout_failed` logged.
- [ ] Double-click buy → single session (button disabled while loading).
- [ ] Browser back / refresh on clean URL → events do **not** re-fire.

### Fundraise progress widget
- [ ] Uses backend ratio: `fundraise_progress=0.5`, goal 10000¢ → bar 50%, "raised / goal" correct.
- [ ] Clamps: ratio `>1` → bar capped at 100% (raised amount still shown); ratio `<0` → 0%.
- [ ] Fallback: no `fundraise_raised` → computes `round(ratio*goal)`.
- [ ] Zero goal → 0% / "0.00 raised" with no NaN.
- [ ] `fundraise_progress_viewed` fires on mount with goal/raised/percentage.

### Series/episode pages & hero CTA
- [ ] Series page fires both `series_view` (legacy) and `series_page_viewed`.
- [ ] Episode page fires `episode_page_viewed` on every mount (with has_access/released/price); playback-URL failure → "Unable to load video…" + `episode_playback_url_failed`.
- [ ] FilmSpotlight hero (owner) reflects upload lifecycle: `Uploading… %` → `Finalising…` → `Processing…` → `Play`; suppresses its own "ready" toast while a global upload is active; processing spinner only once `mainEpisode` exists.
- [ ] Owner of a paid episode sees `Play` (has access), not `Buy`.
- [ ] ContributeWidget copy now reads "100% of **your** contribution".

---

## 4. Dashboard, telemetry & infra

### Funnels tab (new)
- [ ] Appears between "User Metrics" and "Revenue"; renders 5 funnels (Signup, Maker Activation, Viewer, Purchase, Crowdfund).
- [ ] Conversion = step / previous step, rounded; **zero numerator shows "—"**, not "0%"/"NaN%".
- [ ] Shows rolling-window hours; auto-refreshes every 60s; loading shows 6 skeletons.
- [ ] Query sends `X-Dashboard-Password`; only runs when authenticated; wrong password → unauthorized.

### Series-creation analytics
- [ ] Success → `series_created` with series_id, slug, is_draft, has_pilot, userId.
- [ ] Failure → `series_create_failed` with endpoint `seriesService.create` + stack.

### Global error boundary (`app/error.tsx`)
- [ ] Uncaught client error → "Something went wrong" fallback with "Try again" (reset) + "Home" buttons; digest shown if present.
- [ ] Fires `client_uncaught` to backend with stack + pathname.
- [ ] "Try again" recovers on transient errors; "Home" → `/`.

### Misc
- [ ] Number inputs (`type=number`) show **no spinner arrows** in Chrome/Safari/Firefox; typing + arrow keys still work.
- [ ] `site_config` migration applied; `signup_nudge_enabled=false` seeded; public read works.
- [ ] `scripts/delete-auth-user.mjs`: dry-run by default (prints user, no change); `--confirm` hard-deletes; missing service-role key / bad id → clear error + exit 1.
- [ ] `Episode.fundraise_raised` optional field — episodes without it still load.

---

## 5. Backend — Stripe overhaul (committed: backend `f3dff40`)

Repo: `gtv-backend`. The previous "direct charges + 15% platform fee" model is
replaced with "destination charges + $0 platform fee + transparent Stripe-fee
surcharge to the patron." Dory is now the merchant of record. Run these in
Stripe **test mode** end-to-end — money actually has to land where it should,
not just on paper.

### Money model — destination charges
- [ ] **$10 paid episode** (authenticated): Stripe Checkout shows two line items
  (episode price + "Payment processing fee"); patron is charged **$10.61**;
  creator's connected account receives **$10.00**; platform balance Δ ≈ **$0**.
- [ ] **$10 contribution** (authenticated): same breakdown.
- [ ] **$10 guest checkout**: same flow + guest invite email still triggers
  post-purchase.
- [ ] **Statement descriptor** on the patron's card statement reads DORY (per
  Dashboard config), not the creator's Express name.
- [ ] **PaymentIntent metadata** contains `creator_payout_cents`,
  `processing_fee_cents`, and the pre-existing `customer_id`, `creator_id`,
  `series_id`, `content_id`, `content_type`.
- [ ] **No `application_fee_amount` = 15%** anywhere — only `= surcharge`.
- [ ] **`PLATFORM_FEE_PERCENT` env var** can be removed without affecting
  behavior (no fallback path uses it).

### Surcharge math (`_processing_fee_surcharge_cents`)
- [ ] $0.50 → 33¢ surcharge → total $0.83 (still above Stripe's $0.50 minimum).
- [ ] $1.00 → 34¢ → $1.34.
- [ ] $10.00 → 61¢ → $10.61.
- [ ] $100.00 → $3.30 → $103.30.
- [ ] $1000.00 → $30.18 → $1030.18.
- [ ] Across all prices, platform net (surcharge − Stripe fee) ≈ $0 within ±1¢
  rounding.

### Connect account creation (`POST /stripe/connect`)
- [ ] **New creator** → Stripe Account is created with
  `settings.payouts.schedule.delay_days = 7`.
- [ ] **New creator** → `settings.payouts.debit_negative_balances = True`.
- [ ] Existing pre-overhaul accounts retain Stripe defaults — these need
  manual backfill in the Dashboard (or a one-off `Account.modify` script).
  Verify Lani's existing test account before any real launch.

### Webhook — dispute handlers
- [ ] **`charge.dispute.created`** on `/stripe/webhook` (destination-charge
  dispute) → Slack post fires to `SLACK_DISPUTES_WEBHOOK_URL` with amount,
  currency, reason label, due_by date, and dashboard URL
  `https://dashboard.stripe.com/disputes/<id>`.
- [ ] **`charge.dispute.created`** on `/stripe/connect/webhook` (legacy
  direct-charge dispute) → Slack post includes the connected account ID and a
  scoped URL `https://dashboard.stripe.com/<acct>/disputes/<id>`.
- [ ] **`charge.dispute.updated`** on either endpoint → less-urgent Slack post
  with new status.
- [ ] **`charge.dispute.closed`** (won) → green checkmark Slack alert.
- [ ] **`charge.dispute.closed`** (lost) → red ✗ Slack alert.
- [ ] `SLACK_DISPUTES_WEBHOOK_URL` unset → handler logs a warning, no crash,
  no exception propagates to Stripe (webhook still returns 200).
- [ ] Webhook signature verification still rejects unsigned/invalid requests on
  both endpoints (regression check after the dispatch refactor).
- [ ] No transfer is auto-reversed on a dispute — the "Dory takes the hit"
  policy holds (creator's connected-account balance is unchanged after dispute).

### `_handle_successful_payment` under destination charges
- [ ] `payment_intent.succeeded` now arrives at **`/stripe/webhook`** (platform
  endpoint), not Connect — webhook subscription in Stripe Dashboard must
  match. Verify access is granted exactly once (idempotency).
- [ ] Guest checkout → `_resolve_guest_to_user_id` lists Checkout Session
  successfully **without** a `stripe_account` kwarg.
- [ ] Event registration path (`content_type='event'`) still works under the
  new charge model — registration created, transaction_id backfilled.

### Refund flow policy (no code yet — doc + manual check)
- [ ] Issuing a refund via Stripe Dashboard or Refunds API does **not** pass
  `reverse_transfer=True` or `refund_application_fee=True`. Refund comes from
  platform balance; creator's balance is unchanged after a test refund.

### Platform balance hygiene
- [ ] Platform balance has been pre-funded (per `stripe-launch-config.md`
  step 7) before any production cutover so a single dispute doesn't drain
  the platform balance negative.

---

## Regression sweep
- [ ] Existing (pre-branch) accounts log in normally; those with a username set see no banner/modal.
- [ ] Rapid navigation between series/episode pages doesn't duplicate analytics or cause checkout race.
- [ ] Mixed series of free + paid episodes: free plays immediately, paid routes to checkout, correct episode_id tracked.
- [ ] Cross-cutting: a paid-episode purchase from a freshly signed-up
  whitelisted creator's series (touches signup → onboarding → Stripe Connect →
  destination-charge checkout → access grant → webhook → metadata in a single
  flow).

---

## Uncommitted scope (out of this plan)

These are **uncommitted in the working tree** as of this writing — test
separately after their commit lands.

**Frontend (`gtv-frontend`):**
- ContributeWidget inline fee breakdown
  (`apps/web/src/components/series/widgets/ContributeWidget.tsx`) — shows
  "You'll be charged $X.XX — $Y to creator, $Z processing" when the patron
  types a valid amount.
- Shared `processingFeeSurchargeCents` util in
  `packages/shared/src/services/payment/payment.service.ts` (and its re-exports
  in `services/payment/index.ts` and `packages/shared/src/index.ts`).
- Admin "delete user by username" dashboard feature (`SystemManagementTab`,
  `userAdmin.service`, `apps/web/.eslintrc.json`, `scripts/delete-user-references.sql`).
- Misc working-tree churn: `package.json` / `package-lock.json` bumps.

**Backend (`gtv-backend`):**
- Working tree is clean (`f3dff40` covers everything in scope).
