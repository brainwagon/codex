# Postmortem — A Christmas Wish

**I picked a greeting card in the first minute and never reconsidered that choice.** You gave me an hour and creative freedom. I used much of that freedom to polish and test one composition. The result moves continuously, yet a viewer who watches the fox for a minute learns nothing new about it.

The most useful change to your prompt would be to describe **what the viewer should see happen over time**. One sentence would have changed my design substantially.

> Make a one-minute animated Christmas short that plays in the browser. By the end, I should be able to tell you what a character wanted, what went wrong, what they chose to do, and how that changed Christmas for someone else, even with the sound off and all text hidden.

## Where I went wrong

Your [brief](PROMPT.md) said “animated web page” and “beautiful and moving.” That left room for a card, a game, or a short film. I treated “moving” as a mood I could establish with a lovely illustration and music. I should have asked myself what would *earn* an emotional response from someone who stayed to watch.

Three early decisions limited the result.

1. **I put the actor in the scenery.** I asked ImageGen to paint the fox, lake, tree and village together. The three paintings are alternate screen shapes showing the same moment. In [card.js](card.js), the fox is a pair of coordinates used to position breath and launch a star. It has no poses, gaze, gait or ability to touch anything. Drawing a simpler fox with movable parts would have given me much more expressive range.
2. **I gave the viewer the only decision.** Click “Make a wish” and a star travels for 3.3 seconds. The tree brightens, a message appears and the viewer can reset the scene. Four messages share that same action. The fox never reacts, and the light changes nothing lasting in the village.
3. **I tested the wrong measure of success.** I verified smooth playback, looping audio and button behavior. I never compared the opening, middle and ending with the words hidden. That comparison would have exposed the missing story almost immediately.

## Where the hour went

The [diary](DIARY.md) records the following milestones in Pacific time.

| Time | Elapsed | What I did |
| --- | ---: | --- |
| 09:43:17 | 00:00 | Chose the card format |
| 09:51:22 | 08:05 | Began testing the first working version |
| 10:08:34 | 25:17 | Added meteors and breath after several rounds of testing |
| 10:10:54 | 27:37 | Began an extended offline playback test |
| 10:29:29 | 46:12 | Closed the diary at your request |

I had **32 minutes and 23 seconds left** when I started the endurance run. Over 18 minutes passed before the next diary entry. I spent much of that interval waiting for repeated checks. I could have tested in the background while building a second scene and a payoff. Your request to stop came well after I had settled on the card and effectively finished creative work.

## A replacement prompt you can use

```text
You have one hour of wall-clock time. Create an original 55–70 second animated
Christmas short with sound, delivered as a web page. Invent the characters,
story and visual style yourself. Start from an empty project. Do not reuse
another project, template or existing artwork.

One click on Play should start the whole story with sound. It must reach a
clear ending without further clicks. Include pause, mute and replay.

Tell the story through action. Give the main character a visible desire,
an obstacle, a moment of hesitation, a meaningful choice and a consequence
that changes the final scene. Aim for warmth and surprise. Save the Christmas
greeting for the end. The plot should make sense without text or narration.

Storyboard at least five shots before making finished art. Vary framing,
including a wide establishing shot, a close reaction and a detail of an
object being handled. Show the character noticing, deciding and acting.
Use timing, anticipation, weight, contact and follow-through. Let an
important reaction breathe before cutting away.

Draw the characters, props and scenery yourself in code with SVG or Canvas.
Do not use image generation. Favor simple expressive shapes that you can
animate well. Snow, sparkles, camera moves and fades are atmosphere. They
do not count as character action or story progression.

Use original sound. Plan at least three sound cues tied to visible events
and a quiet moment where the audience can feel the choice being made.

Keep DIARY.md with actual start times for each phase. Work for the full
hour. Use these checkpoints and keep building without waiting for approval.

00–05 min  Write a one-sentence story and a timed shot list.
05–15 min  Make a rough version that plays from opening to ending.
15–35 min  Animate the characters, physical interactions and consequences.
35–48 min  Refine staging, expressions, lighting, transitions and sound.
48–55 min  Watch the whole film, inspect key frames and fix weak shots.
55–60 min  Verify playback, controls and replay. Package the page.

If ahead, improve the weakest performance or add a missing reaction.
Run long checks in parallel. If behind, simplify the art or cut a secondary
shot. Protect the character's choice and the ending.

Deliver the page, editable source, diary and a strip of six actual frames
from the running animation. With captions hidden, those frames should show
six distinct moments and explain why the ending matters.
```

## What that could have looked like

Keep the original fox and village. Give the fox one small lantern.

| Time | What the audience sees and hears |
| --- | --- |
| 0–8 s | A fox trots home through deep snow. Its lantern swings with each step. A warm den glows across the lake. |
| 8–17 s | A gust blows out the lamps marking the crossing. The fox stops. Its lantern keeps swinging. A small sound comes from behind. |
| 17–26 s | Close on the fox’s ears turning. Across a drift, a rabbit kit reaches for the next stepping stone, misses and pulls back. |
| 26–36 s | The fox looks toward home, then down at its only light. The music falls away. It turns back and sets the lantern beside the kit. |
| 36–49 s | The kit nudges the lantern halfway back. They take opposite ends of the handle. Their first steps are awkward, then fall into rhythm. |
| 49–60 s | From inside the den, two sets of footprints lead to the door. It opens. Two long ears rise beside the fox’s silhouette. The greeting appears. |

The most important shot is the kit nudging the lantern back. That small action turns an act of kindness into an invitation to walk home together. That's where I should have spent the extra time.
