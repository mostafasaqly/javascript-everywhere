# Grading tools

Grades now land in the **Degrees JS EW** tab automatically, via the Apps
Script web app in `apps-script/Code.gs`. The submission-code path below is
the fallback for when that endpoint is unreachable.

## Automatic flow (normal)

Student ticks everything → Submit → the page POSTs to the Apps Script
endpoint → the script finds their row by email and writes the percentage
into the Day column → the student sees "✓ Recorded — 100%".

Every submission is also appended to the **Debug** tab with a timestamp,
the previous value, level, bonus count, repo link and LinkedIn link — so
you keep an audit trail even though the grade cell is overwritten on a
resubmission.

### Changing the day

`DAY` near the top of each tracker picks the column: Day 1 → D, Day 2 → E,
Day 3 → F, and so on. `app/day01-tracker.html` sets `DAY = 1`,
`app/day02-tracker.html` sets `DAY = 2`, `app/day03-tracker.html` sets
`DAY = 3`, and so on through `app/day10-tracker.html` with `DAY = 10`. The Apps Script needs no edit up to Day 10 — it rejects `day > 10` (`bad_day`), so raise that limit in `apps-script/Code.gs` and redeploy before Day 11.

### One tracker per day

Each day is a self-contained page with its own task model, salt, code
prefix, `localStorage` key and check list — so a student can have Day 01
and Day 02 open at once without one overwriting the other, and a Day 01
code will not decode as Day 02.

| | Day 01 | Day 02 | Day 03 | Day 04 | Day 05 | Day 06 | Day 07 | Day 08 | Day 09 | Day 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Page | `app/day01-tracker.html` | `app/day02-tracker.html` | `app/day03-tracker.html` | `app/day04-tracker.html` | `app/day05-tracker.html` | `app/day06-tracker.html` | `app/day07-tracker.html` | `app/day08-tracker.html` | `app/day09-tracker.html` | `app/day10-tracker.html` |
| Tasks | 5 | 8 | 8 | 10 | 12 | 24 | 6 | 6 | 6 | 6 |
| Checks | 61 required + 6 bonus | 95 required + 7 bonus | 113 required + 8 bonus | 190 required + 10 bonus | 194 required + 10 bonus | 379 required + 20 bonus | 23 required + 4 bonus | 23 required + 4 bonus | 23 required + 4 bonus | 23 required + 4 bonus |
| Code prefix | `D1.` | `D2.` | `D3.` | `D4.` | `D5.` | `D6.` | `D7.` | `D8.` | `D9.` | `D10.` |
| Salt | `js-everywhere-day01-v1` | `js-everywhere-day02-v1` | `js-everywhere-day03-v1` | `js-everywhere-day04-v3` | `js-everywhere-day05-v1` | `js-everywhere-day06-v2` | `js-everywhere-day07-v2` | `js-everywhere-day08-v2` | `js-everywhere-day09-v1` | `js-everywhere-day10-v1` |
| Storage key | `js-everywhere-day01` | `js-everywhere-day02` | `js-everywhere-day03` | `js-everywhere-day04` | `js-everywhere-day05` | `js-everywhere-day06` | `js-everywhere-day07` | `js-everywhere-day08` | `js-everywhere-day09` | `js-everywhere-day10` |
| Codec | `codec.js` | `codec-day02.js` | `codec-day03.js` | `codec-day04.js` | `codec-day05.js` | `codec-day06.js` | `codec-day07.js` | `codec-day08.js` | `codec-day09.js` | `codec-day10.js` |
| Labels | `checks.json` | `checks-day02.json` | `checks-day03.json` | `checks-day04.json` | `checks-day05.json` | `checks-day06.json` | `checks-day07.json` | `checks-day08.json` | `checks-day09.json` | `checks-day10.json` |
| Decoder | `decode-day01.js` | `decode-day02.js` | `decode-day03.js` | `decode-day04.js` | `decode-day05.js` | `decode-day06.js` | `decode-day07.js` | `decode-day08.js` | `decode-day09.js` | `decode-day10.js` |

All ten pages share `roster.json` and the same Apps Script endpoint.

Day 07 and Day 08 were rewritten as problem-style assignments (a warm-up, four problems with examples, and a ship-it task — 23 checks instead of 140+), so their salts are `v2`: codes from the earlier twelve-task pages are rejected instead of being decoded against the wrong check list. See `ASSIGNMENT-FORMAT.md` for the format every day from Day 07 on follows.

Day 06 covers TypeScript **and** the APIs + Task Manager material (24 tasks), so its salt is `v2`: codes from the earlier TypeScript-only Day 06 page are rejected instead of being decoded against the wrong check list.

Day 04 covers two parts (ES6+ and Async JS), so its salt is `v3`: codes from
the earlier ES6-only Day 04 page are rejected as "edited or mistyped" instead of
being decoded against the wrong check list.

### If a student says nothing was recorded

- Check the **Debug** tab — if their row is there, it worked.
- Have them resend the fallback code shown on their receipt.
- `not_on_roster` means their email isn't in column B of the tab.

## Fallback flow — submission codes

1. Student opens the app, enters their registered email (checked against
   `roster.json` — anyone else is turned away).
2. They tick their way through the 61 required checks and fill in their
   repo + LinkedIn links. Progress saves in their browser.
3. **Submit** unlocks only when all 61 are ticked and both links are filled.
   The page shows a 32-character code:

   ```
   D1.1K.ZZZZZZZZZZZZ03Z.WDK9A.5JQG
   ```

4. They send you that code (WhatsApp, Telegram, wherever).
5. You paste the codes into a text file and run the decoder.

## Recording grades

Collect the codes one per line in a file, e.g. `day01-codes.txt`:

```
D1.1K.ZZZZZZZZZZZZ03Z.WDK9A.5JQG
D1.4.ZZZZZZ0ZZ000000.WDK9A.9Q3X    # Menna — resent, ignore the earlier one
```

Then:

```bash
node tools/decode-day01.js day01-codes.txt          # readable table
node tools/decode-day01.js day01-codes.txt --csv    # rows for the sheet

node tools/decode-day02.js day02-codes.txt          # same, for Day 02
node tools/decode-day02.js day02-codes.txt --csv

node tools/decode-day03.js day03-codes.txt          # same, for Day 03
node tools/decode-day03.js day03-codes.txt --csv

node tools/decode-day04.js day04-codes.txt          # same, for Day 04
node tools/decode-day04.js day04-codes.txt --csv

node tools/decode-day05.js day05-codes.txt          # same, for Day 05
node tools/decode-day05.js day05-codes.txt --csv

node tools/decode-day06.js day06-codes.txt          # same, for Day 06
node tools/decode-day06.js day06-codes.txt --csv

node tools/decode-day07.js day07-codes.txt          # same, for Day 07
node tools/decode-day07.js day07-codes.txt --csv

node tools/decode-day08.js day08-codes.txt          # same, for Day 08
node tools/decode-day08.js day08-codes.txt --csv

node tools/decode-day09.js day09-codes.txt          # same, for Day 09
node tools/decode-day09.js day09-codes.txt --csv

node tools/decode-day10.js day10-codes.txt          # same, for Day 10
node tools/decode-day10.js day10-codes.txt --csv


```

The table shows each student's percentage, level, bonus count, and which
checks they missed. The CSV gives you `Row,Full Name,Email,Day 1,Level,Bonus,Submitted`
— the `Row` column is their actual row number in the sheet, so you can paste
the `Day 1` values straight into column C without re-sorting anything.

If a student sends two codes, the later one wins automatically.

## What the code can and cannot do

The code carries the roster index, every check bit for that day, and a timestamp,
signed with a 4-character hash. Editing any part of it makes the decoder
reject it with `Code was edited or mistyped.`

The salt is inside the page source, so a determined student could forge a
code. It stops casual "just type 100" edits, not someone who reads the
JavaScript — which, for this assignment, is arguably a pass anyway. The
links they submit are the real evidence; the code is the tally.

The code does **not** carry their repo link, LinkedIn link, or written
answers — those are far too long to retype. Ask for those separately, or
have students paste them alongside the code.

## Files

| File | What it is |
|---|---|
| `roster.json` | The 52 students — `row` is their sheet row. **Order matters:** codes reference the array index, so append, never reorder. Shared by every day. |
| `checks.json` | Day 01 labels, generated from the app's task model — 61 required + 6 bonus, in bit order. |
| `checks-day02.json` | Day 02 labels — 95 required + 7 bonus, in bit order. |
| `checks-day03.json` | Day 03 labels — 113 required + 8 bonus, in bit order. |
| `checks-day04.json` | Day 04 labels — 190 required + 10 bonus, in bit order. |
| `checks-day05.json` | Day 05 labels — 194 required + 10 bonus, in bit order. |
| `checks-day06.json` | Day 06 labels — 379 required + 20 bonus, in bit order. |
| `checks-day07.json` | Day 07 labels — 23 required + 4 bonus, in bit order. |
| `checks-day08.json` | Day 08 labels — 23 required + 4 bonus, in bit order. |
| `checks-day09.json` | Day 09 labels — 23 required + 4 bonus, in bit order. |
| `checks-day10.json` | Day 10 labels — 23 required + 4 bonus, in bit order. |
| `codec.js` | Day 01 encode/decode, shared with the page. Change it and old codes stop decoding. |
| `codec-day02.js` | Day 02 encode/decode. Same code, different salt and prefix. |
| `codec-day03.js` | Day 03 encode/decode. Same code, different salt and prefix. |
| `codec-day04.js` | Day 04 encode/decode. Same code, different salt and prefix. |
| `codec-day05.js` | Day 05 encode/decode. Same code, different salt and prefix. |
| `codec-day06.js` | Day 06 encode/decode. Same code, different salt and prefix. |
| `codec-day07.js` | Day 07 encode/decode. Same code, different salt and prefix. |
| `codec-day08.js` | Day 08 encode/decode. Same code, different salt and prefix. |
| `codec-day09.js` | Day 09 encode/decode. Same code, different salt and prefix. |
| `codec-day10.js` | Day 10 encode/decode. Same code, different salt and prefix. |
| `decode-day01.js` | The Day 01 script you run. |
| `decode-day02.js` | The Day 02 script you run. |
| `decode-day03.js` | The Day 03 script you run. |
| `decode-day04.js` | The Day 04 script you run. |
| `decode-day05.js` | The Day 05 script you run. |
| `decode-day06.js` | The Day 06 script you run. |
| `decode-day07.js` | The Day 07 script you run. |
| `decode-day08.js` | The Day 08 script you run. |
| `decode-day09.js` | The Day 09 script you run. |
| `decode-day10.js` | The Day 10 script you run. |

## Updating the roster

When students join, add them to the **bottom** of the Degrees JS EW tab,
then:

```bash
# 1. export the tab: File > Download > Comma-separated values
node tools/build-roster.js ~/Downloads/"Saqly Courses Students (Responses) - Degrees JS EW.csv"
node tools/embed-roster.js
# 2. ask Claude to republish the tracker pages
```

`build-roster.js` refuses to write if the new CSV would reorder or drop
anyone already in `roster.json`, because codes carry the array index —
reordering would silently reassign grades to the wrong students. Students
may only be appended.

The roster was built from a CSV export of the sheet on 2026-09-02:
55 students, sheet rows 2–56.

## Day 12–17 (Vue, Node/Express and SQL)

Built by `node tools/build-day-trackers.js` from the problem-style assignments in `Day-12-…` to `Day-17-…` (a warm-up, four problems, a ship-it task: 25–26 required checks + 4 bonus each). Codes use prefixes `D12.`–`D17.` and salts `js-everywhere-dayNN-v1`; files are `app/dayNN-tracker.html`, `codec-dayNN.js`, `decode-dayNN.js`, `checks-dayNN.json`.

These pages are **code-only** (`ENDPOINT = ""`): the Apps Script rejects `day > 10` (`bad_day`). To record grades automatically, raise that limit in `apps-script/Code.gs`, add the new day columns to the sheet, redeploy, and set `ENDPOINT` in the pages. Re-run the builder after editing any assignment; bump `SALT_VERSION` if checks change after students submitted.
