# From a missed wing to one useful sentence

**Best AI-Powered Workflow Story · Afterwing**

At a booth, the next person is already waiting. A player who just missed six wings has time to read one line. Which one? A player pressing consistently before the dot needs different advice from one who hits every red cross. The same final score can hide both habits.

## The assignment

I gave JetBrains Junie CLI one small, testable job. Build the module that makes that distinction offline, together with a regression suite. I specified the units, minimum sample, four reference patterns and wrong-press penalty. I kept the display, clock and player identity out of the contract. The useful part of the brief was

> Use signed hit offsets in milliseconds, a fault count and a miss count. With fewer than four usable samples, wait. Otherwise pick the closest reference in timing and error space. Return a short English cue and the median bias. Keep the input unchanged. Write and run six tests with Node.

The single task produced [the coach](play/coach.mjs) and [six named tests](test/coach.test.mjs). It brought the isolated test count from zero to six before a browser was needed. The run took 21 seconds between the quota preflight and process completion. I did not measure a manual baseline.

## What changed in review

Junie's first version filtered non-finite samples, sorted a copy, handled the two middle samples and compared squared distances. It also repeated each tip in two places. Editing the wrong copy would silently leave the UI unchanged. I removed that lookup, kept the winning profile, normalized negative zero and rewrote each tip around a visible cue. The six original tests remained unchanged. I added integration coverage for sample order and outliers, scoring, clock boundaries, leaderboards, input and the offline manifest.

Try an example from the repository root.

    node --input-type=module -e "import {coach} from './play/coach.mjs'; console.log(coach({offsets:[-150,-140,-130,-120]}))"

The midpoint is −135 ms. The profile is early. The player sees “Wait until the wing covers the center dot.” Four accurate hits mixed with five faults and five misses instead select discipline. The new instruction is “Track one blue wing. Let red crosses pass.”

The classifier compares the signed median divided by 180 and clipped to ±1 with an error fraction capped at one. The numerator is twice the faults plus misses. The denominator counts catches, faults and misses. Four hand-authored prototypes cover early, late, steady and discipline. This is a transparent heuristic with no training data. A short run can be noisy. It does not diagnose skill or distinguish player timing from device lag.

## What the tools did

- **JetBrains Junie CLI 26.12.2** wrote and exercised the timing module and its tests. The requested model was Gemini 3.5 Flash Lite with a four-step limit. The process exited successfully.
- **JetBrains Air CLI** reported usage before and after via its limit command. It provided accounting only. No Air IDE session or Rider session is claimed.
- **Codex** handled the design, integration, simulation, original artwork and sound code, review, browser automation and release checks. The coach runs entirely on the device. The game never calls an AI service.

## Reproducible evidence

| Observation | Value |
|---|---|
| Task window in UTC | 2026-12-17 15:50:24 to 15:50:45 |
| Junie input and output tokens | 19,842 and 2,136 |
| Junie reported total_cost | 0.008375275 |
| Air used quota before and after | 0.24 → 0.25 |
| Air top-up usage | 0.00 → 0.00 |
| Junie draft SHA-256 | 941dd6125b7d2770b528bc487b99ad99e929582963745d160180ad0ed381e667 |
| Reviewed module SHA-256 | ebe478ea8ccb0ebedb19971b601db351edb65fede710abe1d2556ec3db5ded53 |
| Unmodified test file SHA-256 | e69fd6f5feb6ad511168f71093c73b4c3190046c68d754588e478b90ec3f03c3 |

Air is a shared, rounded meter. Its 0.01 change is a cross-check. The per-task figure comes from the Junie run. Public evidence excludes account fields, private session files and raw logs. The demo shows the recorded figures as a labeled receipt.

    node --test test/coach.test.mjs
    node --test
    shasum -a 256 play/coach.mjs test/coach.test.mjs

**Outcome** — six of six original tests and 74 of 74 total checks passed. The suite includes 500 complete simulated rounds. The browser demonstration uses scripted keyboard and pointer inputs at normal speed. It does not present automated scores as fan playtests.
