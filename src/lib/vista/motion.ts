// Paired entrance and exit tracks share a clock. The art settles after the mask.
const masks = [
  ["circle(0% at 19% 77%)", "circle(135% at 19% 77%)"],
  ["polygon(-45% 0,0 0,-40% 100%,-45% 100%)", "polygon(0 0,144% 0,100% 100%,0 100%)"],
  ["inset(0 50%)", "inset(0 0%)"],
  ["circle(0% at 50% 50%)", "circle(75% at 50% 50%)"],
  ["inset(100% 0 0 0 round 45%)", "inset(0 0 0 0 round 0%)"],
  ["ellipse(2% 0% at center)", "ellipse(90% 90% at center)"],
  ["inset(49% 49% round 80%)", "inset(0% 0% round 0%)"],
  ["inset(50% 0)", "inset(0% 0)"],
  [
    "polygon(0 0,0 0,0 50%,0 50%,0 100%,0 100%)",
    "polygon(0 0,100% 0,100% 50%,150% 50%,150% 100%,0 100%)",
  ],
  ["ellipse(70% 0% at 50% 100%)", "ellipse(135% 130% at 50% 100%)"],
  ["inset(90% 40% 0 round 55% 55% 0 0)", "inset(0% 0% 0 round 0% 0% 0 0)"],
  ["polygon(50% 50%,50% 50%,50% 50%,50% 50%)", "polygon(50% -60%,160% 50%,50% 160%,-60% 50%)"],
  ["polygon(50% 0,50% 0,50% 100%,50% 100%)", "polygon(-50% 0,100% 0,150% 100%,0 100%)"],
  [
    "polygon(0 100%,30% 100%,60% 100%,100% 100%,100% 100%,0 100%)",
    "polygon(0 0,30% -40%,60% -10%,100% -20%,100% 100%,0 100%)",
  ],
];
export function reveal(
  before: HTMLElement,
  after: HTMLElement,
  mode: number,
  forward: boolean,
  rate: number,
) {
  const [start, end] = masks[mode],
    d = forward ? 1 : -1;
  const poses = [
    "translateY(14%) scale(1.18)",
    "translateX(-26%) skewX(-12deg)",
    "perspective(1200px) rotateY(36deg)",
    "rotate(-48deg) scale(1.35)",
    "translateY(40%)",
    "scale(1.65)",
    "scale(.62) rotate(24deg)",
    "scale(1.1) translateY(-12%)",
    "translateX(-36%)",
    "rotate(-10deg) translateY(24%)",
    "perspective(1000px) rotateX(-38deg)",
    "rotate(60deg)",
    "scale(1.4) skewX(15deg)",
    "translateY(-16%) scale(1.26)",
  ];
  const duration = rate * (2600 + 90 * (mode % 5)),
    timing = { duration, easing: "cubic-bezier(.72,0,.18,1)", fill: "both" as const };
  const tracks = [
    before.animate(
      [
        { opacity: 1, transform: "scale(1)" },
        { opacity: 0.18, transform: "translateY(" + -d * 12 + "%) scale(.9)" },
      ],
      timing,
    ),
    after.animate([{ clipPath: start }, { clipPath: end }], timing),
  ];
  for (const item of after.querySelectorAll(".vscene"))
    tracks.push(
      item.animate([{ transform: poses[mode] }, { transform: "none" }], {
        ...timing,
        easing: "cubic-bezier(.25,.1,.15,1)",
      }),
    );
  for (const [i, item] of Array.from(
    after.querySelectorAll(".vname,.vcopy>*,.vtext>*,.vcount,.vtiles button,.vvector"),
  ).entries()) {
    tracks.push(
      item.animate(
        [
          { opacity: 0, transform: "translateY(" + d * 44 + "px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          ...timing,
          delay: duration * (0.31 + Math.min(i, 6) * 0.035),
          duration: duration * 0.47,
          easing: "cubic-bezier(.22,.7,.22,1)",
          composite: "add",
        },
      ),
    );
  }
  return tracks;
}
