# ProTracker

WCLAP of [ProTracker](https://github.com/andremichelle/ProTracker) by André Michelle (commit `95f93f2`), built from the original's sources with threads.
Not an official build.

Build: `npm --prefix wclap/commons/page ci --ignore-scripts`, then `scripts/build-port.sh ../protracker` in `circuit-forge`.

## Sound

The playroutine is untouched, the emulator only knows when a damaged module has thrown the routine off (see below). Compared with the author's own bundle at 44.1 and 48 kHz, 16 s each in 4 scenes with a transport that
starts, stops, jumps and changes its tempo, and with moving parameters: all output is the same to the bit, and so are the saved states. The page
is the author's, with one more message (see below).

## What was changed

- The main thread loads modules, edits samples and loads states itself. The original does the first two on the audio thread, with allocations and a
  pass through the whole song. A block that meets the main thread there is silent. A module loaded while the browser suspends the audio is now there at once.
- A module that is too big for the emulated machine's memory is refused. Before, the plugin could not be activated any more after loading it.
- Every module starts in a machine that is cleared first. Before, a damaged module could leave something behind that changed the sound of the next one,
  and modules whose sample data is cut off played what the last module had left in memory.
- Damaged modules: song lengths over 128 and pattern numbers over 127 no longer write past the plugin's lists. A new module in which the
  routine gets lost, so that it never returns, is refused, instead of loading for up to a minute. A saved or edited song is never refused for that: it plays up
  to that place and is then silent until the transport starts again or jumps. So a project always opens again.
- The song is played through in advance when it loads. That now ends early, at most after about 2 s, when it costs far more of the emulated processor than
  songs do. The song still plays as a whole, only jumps behind that place take longer.
- The page says so when a module is refused. Songs with pattern numbers over 99 can be opened again from a saved state.
- Blocks of more than 4096 samples are rendered as a whole. Before, the rest of a long stretch without a tick was old memory.
- A state that is refused changes nothing, parameter values that are not finite numbers are ignored.
- A jump far past the song's end finds the song's loop and leaves out the rounds in between, with the same sound to the bit (see below).
- The host learns the new values after loading a state. What the page and the audio share is atomic.
- The web player's modules (`assets/mods`) have no licence and were removed from this branch, together with the original's workflows.

## Licences

- The bundle is MIT AND AGPL-3.0-or-later. The plugin is MIT, the playroutine public domain, Musashi MIT.
- **The page contains openDAW's libraries (`@opendaw/lib-*`, `studio-enums`), which are AGPL-3.0-or-later.** Their packages say so, the original's README
  doesn't mention it. That licence applies to the built page as a whole, its text is in the bundle as
  `LICENSE-AGPL-3.0.txt`. The page's source is in this repository, with the libraries' versions in `wclap/commons/page/package-lock.json`. The libraries' source at
  exactly these versions is [openDAW at `88113f8`](https://github.com/andremichelle/openDAW/tree/88113f892cea2fa9495289a9c166b6fe0f93ce69/packages).
- The four example modules are "Public Domain" on The Mod Archive (195782, 208535 and 211660 by JAM, 175731 by Katie Cadet), not CC0 as the original's
  README says. The files here are the same as there.
- `assets/ptplay` has the checksum the README names. It was not assembled again.

## What to know

- It plays only with the host's transport: the song follows the project's position and tempo.
- The emulator is one machine per module, so a host that puts two instances into one module gets only the first, as in the original.
- Not tested: in a DAW and in openDAW.
- While the audio is suspended, the plugin takes 64 edits of steps, positions or sample headers. Further ones are refused until the audio runs again.
- A jump past the song's end is replayed on the audio thread and can drop out: with the four example modules 0.04 to 0.12 s at bar 200, 0.08 to 0.2 s at
  bar 3000 (before: 2 s and more), measured in Node on an Apple Silicon Mac. Longer songs need more, up to
  the time of three or four rounds of the song: about 1.5 s for the longest of the modules tried. Songs with Invert Loop (`EFx`) change their own samples, so nothing
  can be left out, and they take longer the further the jump goes, as before.
- An edit that makes the song longer can still allocate memory on the audio thread at the next jump, as in the original.
