# How a new lesson is added

Each day, one lesson goes from "coming soon" to published. Earlier lessons are never deleted or rewritten; the only change to an older lesson is its "next" link.

1. Open `curriculum.json` and find the **first lesson with `"published": false`**.
2. Create `lessons/<slug>.html` with the same structure as `lessons/day-02-road-signs-shapes.html` and `lessons/day-01-theory-test-explained.html`:
   - `<body data-slug="<slug>">` (must match the slug)
   - kicker `Week N · Day N`, title, badges (include the official DVSA topic name)
   - **In one minute** (`.tldr`)
   - **The picture** (`.diagram`): one inline SVG drawn as a vertical stack, viewBox 360 wide, readable on a phone. Boxes `#fdeee6` fill / `#c2410c` stroke, dark text `#1b2333`, grey arrows `#8a94a6`, last box green (`#e3f4ea` / `#1f8a4c`). Simple generic drawings of signs or road layouts are fine; label them as simple drawings, not exact copies.
   - The main explanation, covering every rule in that part of The Highway Code, with tables for numbers (speeds, distances, ages, fines/points where official)
   - **Real situations**: at least 3 road scenarios with what to do and why
   - **Common mistakes** (`.card.mistakes`)
   - **Key terms** (`dl.terms`)
   - **Remember this** (`.say`): one short memory line
   - **Questions people often ask** (`dl.iq`): 2–3 with short answers
   - **Practice questions**: 4 `.q` blocks, right answer marked `data-right`, with a `.why`. Write original questions; never copy DVSA's question bank or commercial question banks.
   - **Try this today** (`.lab`): 10–20 minutes, such as the free GOV.UK practice test, observing on the bus or walk, or reading a Highway Code section
   - **Sources**: GOV.UK only (The Highway Code, Know your traffic signs, theory test pages, DVSA blog, Safe Driving for Life)
   - the done button, then prev/next links
3. Set that lesson to `"published": true` in `curriculum.json`.
4. Update the previous lesson's "next" link.
5. Commit with a message like `Day 3: Road markings`. Commits are authored by Mahyad only: **no Co-Authored-By or Claude-Session lines**.

Style: UK English, short sentences, clear rules with the "must / must not" wording that The Highway Code uses (MUST = the law).
