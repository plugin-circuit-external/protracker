# ProTracker

WCLAP of [ProTracker](https://github.com/andremichelle/ProTracker) by André Michelle (commit `95f93f2`), built from the original's sources with threads.
Not an official build.

Build: `npm --prefix wclap/commons/page ci --ignore-scripts`, then `scripts/build-port.sh ../protracker` in `circuit-forge`.

## Sound

The emulator and the playroutine are untouched. Compared with the author's own bundle at 44.1 and 48 kHz, 16 s each in 4 scenes with a transport that
starts, stops, jumps and changes its tempo, and with moving parameters: all output is the same to the bit, and so are the saved states. The page's
JavaScript and CSS are the same files as in the author's bundle.

## What was changed

- The main thread loads modules, edits samples and loads states itself. The original does the first two on the audio thread, with allocations and a
  pass through the whole song. A block that meets the main thread there is silent. A module loaded while the browser suspends the audio is now there at once.
- A module that is too big for the emulated machine's memory is refused. Before, the plugin could not be activated any more after loading it.
- The host learns the new values after loading a state. The queues between page and audio are atomic.
- The web player's modules (`assets/mods`) have no licence and were removed from this branch, together with the original's workflows.

## Licences

- The plugin is MIT, the playroutine public domain, Musashi MIT.
- **The page contains openDAW's libraries (`@opendaw/lib-*`, `studio-enums`), which are AGPL-3.0-or-later.** Their packages say so, the original's README
  doesn't mention it. That licence applies to the built page as a whole; its source is in this repository.
- The four example modules are listed as public domain on The Mod Archive (195782, 208535 and 211660 by JAM, 175731 by Katie Cadet); the files here
  are the same as there.
- `assets/ptplay` has the checksum the README names. It was not assembled again.

## What to know

- It plays only with the host's transport: the song follows the project's position and tempo.
- The emulator is one machine per module, so a host that puts two instances into one module gets only the first, as in the original.
- An edit that makes the song longer can still allocate memory on the audio thread at the next jump, as in the original.
