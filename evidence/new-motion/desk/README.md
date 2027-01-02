# Sakae · Build review · 2 January 2027

[Open the study desk](http://127.0.0.1:4526/motion-desk/) · [Directory preview](directory.jpg) · [Inventory](../../../PRODUCTION-TRACKER.md)

The desk holds two new websites, two replacements and a six-frame Backstretch proof. Each entry opens a full route. Expand its scene list to jump into the route or isolate a single scene. All five entries await owner review. The approved pilots retain their original sources.

| Production build | Site notes | Browser recording | Initial bytes | In context + solo |
| --- | --- | --- | ---: | ---: |
| [Carbon Copies](http://127.0.0.1:4526/carbon/) | [F063](../../../docs/motion/families/F063/README.md) | [Case return](../F063/review.mp4) | 1,055,853 | 15 + 15 |
| [Broadsheet](http://127.0.0.1:4526/broadsheet/) | [F006 S02](../../../docs/motion/families/F006/README.md) | [Poster workshop](../F006/broadsheet/review.mp4) | 1,023,887 | 16 + 16 |
| [Return Address](http://127.0.0.1:4526/atlas50/return-address/) | [F015](../../../docs/motion/families/F015/README.md) | [Sorting flight](../F015/review.mp4) | 1,044,957 | 20 + 20 |
| [Dress Circle](http://127.0.0.1:4526/atlas50/dress-circle/) | [F016](../../../docs/motion/families/F016/README.md) | [Two seating zones](../F016/review.mp4) | 1,301,024 | 20 + 20 |
| [Backstretch pass](http://127.0.0.1:4526/backstretch-pass/) | [F013 study](../../../docs/motion/backstretch/PASS.md) | [Possession and reversal](../F013/review.mp4) | 982,410 | 6 + 6 |

## Test scope

Apple M3 Ultra, headless Chrome 159.0.8154.113. [Production results](links.json) show 154 correct targets with no reported console errors, page exceptions or HTTP status failures. Isolated mode must expose exactly one numbered scene. The count excludes the SvelteKit announcement node. Initial bytes sum navigation and resource transfer sizes from a fresh context at first readiness, before scrolling. The local static server did not apply HTTP compression. Lazy downloads, including the Carbon Copies press, can add bytes later.

The production sweep tested opening overflow at 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 430 × 932, 390 × 844, 375 × 812, 320 × 568 and 844 × 390. It checked the numbered destinations at 1280 × 800. Look through [Carbon Copies on desktop](../F063/wide.jpg) and [phone](../F063/phone.jpg), [Backstretch on desktop](../F013/wide.jpg) and [phone](../F013/phone.jpg). The [interaction tests](tasks.json) include one-page printing, WebGL loss, reload, invalid choices, grip recovery, history navigation and playback interruption. The [timing trace](../F013/round-trip.json.gz) is separate from the silent screen recordings. A frame interval is a browser measurement. It cannot establish input latency on a physical phone.

The per-site reports cover [Broadsheet](../F006/broadsheet/checks.json), [Return Address](../F015/results.json) and [Dress Circle](../F016/README.md). Independent visual review included desktop and phone. Changes included unclipping the air mail stamp and the number on the red door, making the spring flap copy descriptive, moving the soloist into the portrait frame, reducing phone seat-map overflow, correcting the timetable giveaway, preserving the yellow claim slip and cutting the shared grip precisely. A second review of the print workshop checked the plate crop, street mockup and exported proof. Several controls are small at 320 px. Check physical tap accuracy and software keyboards before sign-off.

## Build and repeat

Node 26.15.1, Svelte 5.64.0, SvelteKit 3.7.1, Vite+ 1.12.0 and existing locked dependencies. No package changes. TypeScript with no emit, scoped Oxlint and the repository test suite passed, 796 tests in 36 files. The isolated static site built successfully. Vite reported a client chunk above 500 kB before compression. It remains a profiling target. The large legacy export was excluded. Previous sessions on ports 4524 and 4525 remain separate.

From the repository root run `node evidence/new-motion/desk/build.mjs`. The script prints a temporary staging directory under .vite. Serve its build subdirectory locally on port 4526. Use the following commands with Chrome and FFmpeg available.

```sh
node evidence/new-motion/desk/check.mjs
node evidence/new-motion/desk/tasks.mjs
node evidence/new-motion/desk/record.mjs
```

Use a separate scratch destination before replacing any reviewed recordings. Firefox, Safari/WebKit, physical phones, 120 Hz and low-power GPUs, and long-session memory profiling across the suite are pending. Neither a public deployment nor an owner decision is recorded.
