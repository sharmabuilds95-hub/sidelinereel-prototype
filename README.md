# SidelineReel: Right Kid Check

A small clickable prototype. It stops a child's highlight clip from landing in a teammate's reel.

**[Open the prototype](https://sharmabuilds95-hub.github.io/sidelinereel-prototype/)** (works on a phone too)

![Opening screen of the prototype](preview.png)

## The problem

SidelineReel is an app for youth sports clubs. It reads shirt numbers in game footage and builds a highlight reel for each child. When two numbers look alike, such as 14 and 4, a clip can go to the wrong family.

## How the check works

1. **Clear number:** the clip goes straight into that child's reel.
2. **Unsure:** the app looks a few seconds before and after for a clearer view.
3. **Coach:** if it is still unsure, the coach picks the child, using clear pictures to compare.
4. **Parents, as a last resort:** if the coach can't tell, the possible parents are asked at the same time. The first yes settles it.
5. **Support:** if nobody can settle it, the clip stays out of every reel.

Reels never wait for a check. A child with no highlight gets everyday game moments instead.

## Try this

- Pick the right child for the first clip, then tap "I can't tell" on the second.
- Start over and pick the wrong child on purpose. Then tap "Not my child" on that reel.

## Test

```
node test.js
```

It runs every combination of coach and parent answers for the sample game (2,268), plus random misread numbers on made-up teams.

**Known gap:** a digit misread as a different digit, such as a 3 read as an 8, is not caught when a teammate wears that number. In the test this happened in about 4% of those misreads.

## What is not real

The clips are drawings and the names are made up. It does not read real video or send real notifications.

## Files

| File | What it does |
|---|---|
| `index.html` | The page |
| `app.js` | The matching rules and the screens |
| `style.css` | The design |
| `test.js` | The stress test |

Product decisions by Rishabh Sharma. Built with Claude.
