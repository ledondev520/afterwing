# Afterwing

One minute to take the room. Catch blue wings as they cross the pads. Leave red crosses alone.

An independent entry for the Cloud9 × JetBrains hackathon, **Category 3 · Event Mini Game**. All art and audio are generated locally using Canvas 2D and Web Audio. There are no dependencies, tracking scripts, accounts, remote models, data feeds or third-party assets.

## Play

Serve the contents of [play](play) at any static HTTP path ending in a slash. From the repository root, one local option is

    python3 -m http.server 8080 --bind 127.0.0.1 --directory play

Open [the game](http://127.0.0.1:8080/) in a recent Chromium browser. JavaScript modules need an HTTP origin. The server only serves files. For an event with no internet access, run that command on the booth computer. For a hosted copy, load once on HTTPS and let the offline worker activate before going offline.

- Press **Enter** or **Play now**. Tap a lane, or press **A / S / D**, **← / ↓ / →** or **1 / 2 / 3**.
- A wing within 225 ms of center scores 100. Within 72 ms it scores 150. The ninth catch and every uninterrupted catch after it pays double.
- A missed wing breaks the chain. A wrong press also costs 75, with a floor of zero. Red crosses can always be ignored.
- The three 20-second stages shorten the gap between wings. The bottom line compares your score with the leader at the same elapsed second.
- Press **Escape** to pause or resume, **M** to mute. The waveform icon reduces motion. The fullscreen control appears on supported devices. Sound is optional and color is backed up by different silhouettes.
- After a run, see the timing plot and a practice tip. **Share card** uses the system share sheet when available and otherwise downloads a PNG. The game never posts on your behalf.

## Run a booth

1. Use **Leaderboard → Second screen**. Move that window to the audience display. The [monitor](http://127.0.0.1:8080/?board) and the game need the same computer, browser profile and origin. Keep the playing tab visible. Switching away pauses play.
2. A local calendar day sets one course for everyone. The top ten completed nonzero scores stay on this device. Ties favor more perfect hits, then accuracy, then the earlier run. Each pilot gets a random callsign. The previous leader's second-by-second score supplies a pace target.
3. Each new run clears input, timers, score and combo. Unattended pause and result screens return home after 30 seconds. An idle board or instructions page closes after 45 seconds. The audience display stays open. A day change takes effect on the next run.
4. Keep audio low or muted. Use the reduced-motion mode to remove ambient motion and burst particles. The moving targets remain essential. This is a visual timing game and requires sight for live play.

With storage blocked, scores live in memory for the current tab. Live updates use BroadcastChannel. Cross-window updates require browser support. A local board is for friendly competition and is editable by someone with access to the device. It is not an anti-cheat or prize verification system.

## Verify and inspect

Run these from the repository root with modern Node.js (tested on Node 26). No install step is required.

    node --test
    node --test test/coach.test.mjs

- [Simulation and score storage](play/race.mjs) use absolute crossing times, deterministic course generation and bounded local records.
- [Artwork](play/art.mjs), [screens](play/display.mjs), [synth](play/audio.mjs) and [application](play/app.mjs) handle rendering, feedback and input.
- [Timing coach](play/coach.mjs) is a small offline nearest-prototype classifier. [Read the JetBrains workflow](AI_SHOWCASE.md) for its origin, tests and limitations.
- [Offline worker](play/sw.js) caches only the game manifest. Bump the cache suffix on every release. Close previous tabs to activate an update.

All names and graphics inside the game are original. No GRID or Riot assets are used. The event hosts do not endorse this independent entry. Source and original game assets are available under the [MIT license](LICENSE).
