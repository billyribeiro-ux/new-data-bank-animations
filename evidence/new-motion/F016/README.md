# Dress Circle review

The [brief and storyboard](../../../docs/motion/families/F016/README.md) describe the seat logic and image sources. Compare the [previous opening](before.jpg) with the new [desktop](house.jpg) and [phone](phone.jpg) seating plans. The [programme contact sheet](programme.jpg) captures the first viewport at each section in order. Short sections show a glimpse of the next section. The [isolated phone views](solo-mobile.jpg) use reduced motion.

Follow D5 through the [seating tilt](rake.jpg), [expanding frame](crossing.jpg) and [duet](duet.jpg). Compare [H5 upstairs](ensemble.jpg). All three rehearsal choices were also checked at phone size, [B5](phone-solo.jpg), [D5](phone-duet.jpg) and [H5](phone-ensemble.jpg).

## Reproduce

From the repository root with the local server running and Chrome installed, run the following command.

```sh
ORIGIN=http://127.0.0.1:4519 node evidence/new-motion/F016/check.mjs
```

This refreshes only the new captures and [results](results.json). The original before image is retained. The script opens isolated browser contexts, exercises keyboard and emulated touch, verifies all section targets and reduced-motion phone solo routes, and compares the chart transform and aperture at the same point in both directions. It checks the downloaded SVG content, local note lifecycle, selectable views and blocked media/storage fallback. The expected network failures in the deliberate fallback test are excluded from the console check.

The automated run uses headless Chrome on this machine. Mobile dimensions and touch are emulated. It does not establish physical device frame pacing, other browser behaviour or owner acceptance.
