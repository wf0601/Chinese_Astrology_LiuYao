# Liu Yao Chart Caster · Perpetual Calendar

[中文](README.md) · **English**

An offline Liu Yao (六爻) divination tool: set the time, pick the six lines, and the full chart is
built for you — najia stem-branch attribution, six relatives, Self/Other lines, hidden spirits, six
spirits, voids and clashes. Comes with a perpetual calendar for lunar dates, sexagenary pillars,
solar terms and day-selection notes.

**Everything is computed on your own device.** The chart engine is pure functions, the calendar comes
from `lunar-typescript`'s local algorithms, randomness from `crypto.getRandomValues`, and saved charts
live in `localStorage`. No network request is ever made at runtime; built as a PWA, it can be added to
your home screen and used with the network off.

## What Liu Yao is

Liu Yao (六爻, "six lines") is a Chinese divination method, also called najia divination (纳甲筮法)
or King Wen hexagrams (文王卦). It uses the same 64 hexagrams as the *I Ching*, but it does not read
them through the classic's judgment and line texts at all. The system is traditionally credited to
Jing Fang (京房, 78–37 BCE) of the Western Han, and it works symbolically instead of textually.

A hexagram is six lines, each yin (broken) or yang (solid), built from the **bottom up** — the 1st
line is at the bottom of the drawing, the 6th at the top. Casting produces two things at once: the
lines themselves, and which of them are **moving**. A moving line is one that is about to flip into
its opposite; flipping them all gives a second hexagram. The first is the *primary* hexagram
(本卦), read as the situation at hand; the second is the *transformed* hexagram (变卦), read as
where it is heading.

What makes Liu Yao its own art is what happens next — the step this app automates, called
"dressing the hexagram" (装卦). Each of the six lines is assigned:

- a **stem and branch** (纳甲) determined by the trigram the line sits in, and therefore one of the
  five phases — wood, fire, earth, metal, water;
- a **relative** (六亲), found by comparing that phase against the phase of the hexagram's *palace*
  (卦宫): Parents (父母), Siblings (兄弟), Offspring (子孙), Wealth (妻财), Officer (官鬼);
- one of the **six spirits** (六神), counted off from the stem of the day you cast on.

Two lines are singled out as **Self** (世) and **Other** (应), fixed by where the hexagram falls in
Jing Fang's eight palaces. The reading is then done by asking how the *day* and *month* branches of
the moment of casting — plus the moving lines — support or attack the one relative that stands for
your question, the **significator** (用神). Ask about money and Wealth is the significator; about an
illness, Offspring is the medicine and Officer the disease; about a document or a house, Parents.

So the raw material of a Liu Yao reading is not a passage of text to interpret — it is a small table
of interacting symbols, most of which depend on the calendar. That is exactly why a paper almanac has
always sat next to the coins, and why this app carries a perpetual calendar with it.

## How to cast a hexagram

Custom holds that you ask about one matter, with a settled mind, once. Phrase the question before you
touch the coins, and type it into **所占何事** so the saved record still makes sense to you later.

Whichever way you cast, first set the time at the top of the 起卦 panel: **系统时间** follows the
system clock (it freezes the instant the sixth line is set), or **自定时间** lets you type in a
year/month/day/hour to enter a reading you made earlier. The four pillars shown under it are what the
whole chart is judged against, so it is worth getting right.

### With three coins (铜钱摇卦)

Traditionally three identical bronze coins with a square hole — a Qing 乾隆通宝 and its like — but
any three matching coins do. One face counts as yang and the other as yin, and you must keep it
consistent for all six throws. This app follows the usual convention: the plain reverse (背) is
**yang**, the inscribed face (字) is **yin**, and the coins on screen are labelled that way.

Throw all three coins together. That is one line. Count the yang faces:

| Yang faces | Value | Line | Symbol |
| --- | --- | --- | --- |
| 3 | 9 | old yang 老阳 — solid, **moving** | ○ |
| 2 | 8 | young yin 少阴 — broken, still | |
| 1 | 7 | young yang 少阳 — solid, still | |
| 0 | 6 | old yin 老阴 — broken, **moving** | × |

The numbers come from the old way of counting: a yang face is worth 3 and a yin face 2, so the three
coins total 6, 7, 8 or 9. The two extremes, 6 and 9, are the lines that move — yin and yang at full
strength, and therefore about to turn into their opposite.

Throw six times in all. **The first throw is the bottom line**, and you work upwards to the sixth.
In the app, tap 摇一爻 six times (or 一气摇满 to run all six), and each result is stacked from the
bottom of the ladder up, exactly as you would draw it on paper. Randomness comes from
`crypto.getRandomValues`, locally.

If you threw real coins on your desk, use **手动点爻** instead and enter what you got. That panel is
laid out the way a chart is drawn — 六爻 (the 6th line) in the top row, 初爻 (the 1st) in the bottom
row — so your first throw goes into the bottom row and you fill upwards.

### With three numbers (数字起卦)

This borrows the trigram numbers of the Earlier Heaven arrangement (先天八卦数):

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 乾 Heaven | 兑 Lake | 离 Fire | 震 Thunder | 巽 Wind | 坎 Water | 艮 Mountain | 坤 Earth |

Take any three numbers — spoken by the person asking, a page number, a plate number, whatever the
moment hands you — and enter them as 上卦数 / 下卦数 / 动爻数:

1. **first number mod 8** → the upper trigram (a remainder of 0 counts as 8, 坤 Earth)
2. **second number mod 8** → the lower trigram
3. **third number mod 6** → which line is moving, counted from the bottom (0 counts as 6)

For example 27, 14, 9 → 27 mod 8 = 3 → 离 Fire above; 14 mod 8 = 6 → 坎 Water below; 9 mod 6 = 3 →
the 3rd line moves. That is 火水未济 with a moving third line. The app prints these three steps
under the buttons so you can check the arithmetic. Which number feeds the upper trigram differs
between teachers; this app takes them in the order above.

### From the time (时间起卦)

The Plum Blossom method (梅花易数), when nothing else is at hand. Numbers are taken from the moment
itself: the upper trigram from (year branch + lunar month + lunar day) mod 8, the lower trigram from
that same sum plus the hour branch, mod 8, and the moving line from the total mod 6. Press
按此时起卦 and the app both casts and shows its working.

## Features

**Casting** (`src/lib/cast.ts`) — four methods, described step by step under
[How to cast a hexagram](#how-to-cast-a-hexagram):

- **By hand** (手动点爻) — pick each line yourself, from the 6th down to the 1st
- **Three coins** (铜钱摇卦) — simulated throws, randomness from `crypto.getRandomValues`
- **By numbers** (数字起卦) — three numbers, Earlier Heaven trigram numbers
- **By time** (时间起卦) — Plum Blossom method (梅花易数)

The time can follow the system clock (it freezes the moment the sixth line is set) or be typed in by
year/month/day/hour to enter a past reading. For the late Zi hour (23:00–24:00) you can choose either
day-pillar convention — count it as the next day or as the current one.

**Chart building** (`src/lib/hexagram.ts`)

Jing Fang najia (京房纳甲) stems, branches and five phases; the eight palaces fixing the palace,
Self (世) and Other (应) lines; six relatives (六亲); six spirits (六神, started from the day stem);
hidden and flying spirits (伏神/飞神); void (旬空), month-broken (月破), day-clash (日冲), lines
sitting on the day or month branch; how month and day act on each line; the shensha
(驿马 post-horse, 桃花 peach blossom, 贵人 nobleman, 羊刃 goat blade); moving lines with their
transformed lines, including turn-back generation/control and advancing/retreating branches; line- and
hexagram-level 反吟/伏吟; plus the nuclear (互), opposite (错) and reversed (综) hexagrams.

You can also pick a significator (用神) by topic, and the chart lists its supporting (元神), hostile
(忌神), draining (泄神) and enemy (仇神) relatives together with where each falls in the chart.

**Both the original and the transformed hexagram are described in full**: name, palace and its phase,
position in the eight-palace sequence (本宫卦 palace hexagram, 1st–5th 世卦, 游魂卦 Wandering Soul,
归魂卦 Returning Soul), Self/Other lines, King Wen sequence number, and whether it is a six-clash
(六冲) or six-harmony (六合) hexagram. Relations between the two are flagged as well: harmony turning
to clash, clash turning to harmony, and inner/outer trigram 反吟/伏吟.

**Perpetual calendar** (`src/lib/calendar.ts`)

A Gregorian month grid annotated with lunar days, solar terms and festivals. The day panel gives the
four pillars and eight characters, zodiac animal, void branches, nayin (纳音), clash and sha,
day officer (建除), nine stars, the 28 lunar mansions, auspicious and inauspicious activities
(宜/忌), lucky and baleful spirits, and the wealth/joy/fortune directions. You can look a Gregorian
date up from a lunar one (leap months included), or send any day over to be used as the casting time.

**Saved charts** (`src/lib/storage.ts`)

Save, annotate, revisit and delete readings; export and import JSON to keep your own backup.
The data stays on your machine and is never uploaded.

## Usage

**1. A single HTML file (no server — just double-click it)**

```bash
npm install
npm run build:html   # → dist-single/六爻装卦.html
```

The JavaScript, CSS and icon are all inlined into that one file. Open it in a browser and it works —
copy it to a USB stick, send it to a friend, drop it into Files on your phone. No network, no node
needed. Saved charts live in that browser's `localStorage`, so they are lost if you switch browsers
or clear site data; use **导出 (Export)** to keep a JSON backup.

**2. A macOS app (drop it in the Dock, one click to open)**

```bash
npm run build:app   # → dist-app/六爻装卦.app
```

Drag `六爻装卦.app` into Applications or onto the Dock and you never need a terminal again; it also
shows up in Launchpad and Spotlight. The bundle simply carries the single-file page above and hands it
to your default browser. The icon is generated from `public/icon-512.png` with `sips` and `iconutil`.
An app you built yourself carries no quarantine attribute, so Gatekeeper won't block it.

Only a code change calls for another `npm run build:app`; day-to-day use never touches the terminal.

**3. Web page / PWA (installable, opens like an app)**

```bash
npm run build     # → dist/, includes a service worker
npm run preview   # local preview; turn the network off to verify offline use
```

Put `dist/` on any static host (or run `npx serve dist` locally), open it on your phone and choose
"Add to Home Screen". After the first load it runs completely offline.

**Development**

```bash
npm run dev       # dev server
npm test          # unit tests for the chart engine and the calendar
npm run lint
```

## Layout of the code

```
scripts/
  inline-html.mjs  inlines the build output into one HTML file
  make-app.mjs     wraps that page into a macOS app bundle
src/lib/           pure logic, no React
  constants.ts     stems, branches, phases, trigram najia, the 64 hexagrams by palace, shensha
  hexagram.ts      the engine: buildChart, plus analyzeYongShen for significators
  cast.ts          the four casting methods
  calendar.ts      calendar: pillars, lunar dates, solar terms, day selection
  storage.ts       saved charts
  format.ts        chart as plain text
  *.test.ts        vitest
src/components/    the interface
```

The chart follows the traditional layout: line position, six spirit and hidden spirit on the left;
six relative, najia stem-branch-phase and the line itself in the middle; Self/Other and the
transformed line on the right. The one-character marks read:

| Mark | Meaning | Mark | Meaning |
| --- | --- | --- | --- |
| 空 | void (旬空) | 马 | post-horse (驿马) |
| 破 | month-broken (月破) | 花 | peach blossom (桃花) |
| 冲 | clashed by the day branch | 贵 | nobleman (天乙贵人) |
| 日 | sits on the day branch | 刃 | goat blade (羊刃) |
| 月 | sits on the month branch | | |

The significator panel only states what the chart shows — voids, generation and control, movement and
transformation, Self and Other. It does not pronounce the outcome for you.
