# Spec — Fast dream capture

**Tickets:** T-010 (text capture), T-011 (voice capture + transcription).

## User story

> As someone half-awake at 6am with a dream slipping away, I want to capture it in seconds — by voice or a few words — before it's gone, without fighting the app.

## Why it matters

Capture is the **core daily habit** and is fully valuable **single-player**. Dreams evaporate on waking; friction kills the habit and the whole product with it.

## Flow

1. From cold app, the **CaptureSheet** opens in **one tap** (also reachable from a morning notification — fast-follow).
2. Default to the **fastest path**: a large voice button, with text as an alternative.
3. **Voice:** tap-hold or tap-to-start; record; on stop, audio is stored and sent to the **Claude proxy** for transcription → `Dream.text`, `Dream.audioUri`, `mode = 'voice'`.
4. **Text:** type freely; minimal chrome; autosave.
5. On save, a `Dream` is written **local-first** (renders instantly), `capturedAt` = now, `dreamDate` = the night it belongs to, then syncs.
6. `sharedWithPartner` defaults from the space setting; a quick per-dream private toggle is available.

## Constraints

- **≤2 taps + input** from cold app to a saved dream.
- **Works offline** — morning connectivity is unreliable; queue and sync later.
- **No keys in client** — transcription goes through the proxy.
- Tone of any prompt/placeholder follows `DESIGN.md` (soft, sleepy, warm).

## Acceptance criteria

- [ ] CaptureSheet opens in one tap from cold app.
- [ ] Text capture saves a `Dream` that renders immediately and survives offline, syncing later.
- [ ] Voice capture records audio, transcribes via the proxy, and stores `audioUri` + `text` with `mode = 'voice'`.
- [ ] `capturedAt` and `dreamDate` are set correctly (dreamDate handles "logged the next morning").
- [ ] Per-dream `sharedWithPartner` toggle works and defaults from the space.
- [ ] Fully functional with `memberB === null` (single-player).
- [ ] No API keys anywhere in the client.

## Notes for later

- Morning capture push notification (fast-follow).
- Quick-tag / mood chips at capture time.
- Re-transcribe / edit transcription.
- Lock-screen / widget quick capture.
