# Midnight Bay

[Watch Midnight Bay on GitHub Pages](https://sehaparkk.github.io/midnight-bay/)

A countdown to **January 1, 2027 at 12:00 AM Pacific Standard Time**. Each colored zero or one is a tiny piece of a moving Irvine nightscape. The illustration brings the Great Park Balloon, Spectrum SunWheel, Saddleback peaks and a Woodbridge-inspired lakeshore into one imaginary panorama.

At midnight the clock gives way to 2027, fireworks burst over the lake and a golden sun climbs above the ridge. This 50-second sunrise is part of the celebration.

Open [index.html](index.html) directly in Chrome. All the graphics and sound effects run in the browser. No downloads, build tools or network connection are needed.

You can also serve the project from this folder.

```sh
python3 -m http.server 2027 --bind 127.0.0.1
```

Visit [the local preview](http://127.0.0.1:2027/).

## Controls

| Action | Effect |
| --- | --- |
| Click, tap or drag through the sky | Launch fireworks at your pointer |
| Space | Launch a single firework |
| B or the 01 icon | Switch between binary and pixel art |
| P or the starburst | Start or stop a 15-second preview of the fireworks and sunrise. The real clock keeps counting. |
| M or the speaker | Toggle firework sounds, initially off |
| F or the corner icon | Enter or exit fullscreen |
| H | Hide or restore the clock and controls |
| Escape | Leave fullscreen or restore the controls |

## On New Year's Eve

Keep the tab visible and the computer awake with its clock set automatically. Fullscreen requests a screen wake lock on browsers that support it. Sleep and background-tab restrictions can pause rendering.

The target in `clock.js` is fixed to midnight in Los Angeles, the same instant as 08:00 UTC. Every frame checks the computer's clock, so the viewer's local time zone and missed animation frames do not change the deadline. Opening or resuming the page after midnight starts the celebration immediately.

`sky.js`, `landmarks.js`, `city.js` and `bay.js` draw the landscape. `dawn.js` times the sunrise and its reflection. `binary.js` samples the scene into a grid and draws the clock in binary mode. `pixels.js` supplies the drawing primitives. `fireworks.js` controls the rockets, character particles, reflected light and synthesized sound effects. `main.js` handles input and animation.
