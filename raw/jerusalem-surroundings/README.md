# The surroundings of Jerusalem: raw materials

- `mon5.py`: the stone parts of the kit's set `mtj`: city wall (w0, w1), tower (t0), Psephinus (t1), gate (g0), rock tombs (r0 to r2), Absalom with Jehoshaphat's door (k0), Bene Hezir with Zechariah (k1), Helena's tomb (k2), the cliff of Siloam (s0, s1) and its Monolith (s2), garden walls (f0, f1), a watchman's tower (h0).
- `town.py`, `pack4.mjs`: the town kit's own files with the set `mtj` added. `bash raw/workshop.sh surroundings <folder>` lays the whole generator out.
- `place.js`: run in the page of the running game; it finds slopes for scattered tombs and level plots for gardens. Its result is kept in `src/land/outskirts-tombs.txt` and `outskirts-gardens.txt`.

What is known and what is guessed: AGENTS.md, "The surroundings of Jerusalem".
