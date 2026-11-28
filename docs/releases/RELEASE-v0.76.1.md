# solMaxima 0.76.1 · Fair play

Students should answer in English by themselves, not with a translator. 0.72.0 already stopped browsers from
translating the page and paused the game behind a notice if a translator did it anyway. This release closes
the remaining gaps, using the same `fair-play.js` as Mr. Saymaz's other games.

## No select-to-translate anywhere

Text in play could not be selected, but the home screen's text could, so a long press offered **Translate**.
Now no text in the game can be selected, copied or dragged out, and the long-press and right-click menus
(Copy / Look Up / Translate) don't open. Text boxes still work.

## Leaving the game costs the first-try credit

If the student leaves the game for 2 seconds or more while a task is on screen (switching to another app, such
as a translator, or putting a split-screen app in focus), the items that were on screen still count when
answered right, but as missed: no mastery or growth, the task can't be perfect, and the items come back for
review. A note in English and Turkish tells the student when they come back. A quick glance at a notification
(under 2 seconds) changes nothing, and leaving when no task is open changes nothing.

## Unchanged

The translation guard (`translate-guard.js`) still shows its own notice and pauses the game while a page is
translated; `fair-play.js` runs with its own lock screen turned off (`lock: false`).

## Files

- `src/fair-play.js` (new, shared with the other games), loaded by `src/index.html` before `config.js` and
  listed in the offline shell.
- `src/corridor-app.js`: `FairPlay.install` and the missed-item rule in `submit`.
