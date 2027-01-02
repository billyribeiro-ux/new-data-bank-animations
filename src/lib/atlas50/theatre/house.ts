import { gsap } from "gsap";

// One scroll position drives the whole crossing. The image and its aperture
// share an ease so the projected image covers the moving frame in both axes.
export function mountHouse(root: HTMLElement, update: (chapter: number) => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pin = root.querySelector<HTMLElement>(".pin");
  const screen = root.querySelector<HTMLElement>(".aperture");
  const slot = root.querySelector<HTMLElement>(".picture");
  const chart = root.querySelector<HTMLElement>(".chart");
  const sections = Array.from(root.querySelectorAll<HTMLElement>("section"));
  let context: gsap.Context | undefined, timeline: gsap.core.Timeline | undefined;
  let positions: number[] = [];
  let started = false,
    raf = 0,
    last = 0;
  const refresh = () => {
    raf = 0;
    const y = scrollY;
    const p = Math.min(1, Math.max(0, y / positions[1]));
    if (timeline) timeline.progress(p);
    if (pin) pin.inert = !!timeline && p > 0.62;
    const next = positions.findLastIndex((top) => y + innerHeight * 0.29 >= top) + 1;
    const chapter =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
        ? sections.length
        : Math.max(1, next);
    if (last !== chapter) {
      update(chapter);
      last = chapter;
    }
  };
  function measure() {
    if (raf) cancelAnimationFrame(raf);
    context?.revert();
    timeline = undefined;
    positions = sections.map((el, i) => (i === 0 ? 0 : el.getBoundingClientRect().top + scrollY));
    if (pin && slot && screen && chart && !reduced.matches) {
      const b = pin.getBoundingClientRect(),
        a = slot.getBoundingClientRect();
      const x = a.left - b.left,
        y = a.top - b.top;
      const x2 = b.width - x - a.width,
        y2 = b.height - y - a.height;
      // End at the visible stage below the fixed masthead. Portrait framing
      // reserves the foot of the frame for the programme text.
      const head = root.querySelector<HTMLElement>(".mast")!.offsetHeight;
      const imageW = Math.max(b.width, (Math.min(b.height - head, b.width * 1.12) * 16) / 9);
      const imageH = (imageW * 9) / 16;
      const lift =
        imageH < b.height - head - 1
          ? Math.min(0, imageH / 2 - b.height * 0.405)
          : head + (imageH - b.height) / 2;
      const scale = Math.max(a.width / imageW, a.height / imageH);
      const im = screen.querySelector<HTMLElement>(".celluloid")!;
      context = gsap.context(() => {
        gsap.set(im, {
          width: imageW,
          height: imageH,
          left: (b.width - imageW) / 2,
          top: (b.height - imageH) / 2,
        });
        timeline = gsap
          .timeline({ paused: true })
          .fromTo(
            ".bill>*,.chart-key,.stage-note",
            { opacity: 1, y: 0 },
            { opacity: 0, y: -24, duration: 0.33, ease: "power2.in" },
            0,
          )
          .fromTo(
            chart,
            { rotationX: 0, y: 0, x: 0 },
            {
              rotationX: 66,
              y: chart.offsetHeight * 0.28,
              x: b.width > b.height ? -0.065 * b.width : 0,
              transformPerspective: 870,
              transformOrigin: "50% 0%",
              ease: "power2.inOut",
              duration: 0.6,
            },
            0,
          )
          .fromTo(chart, { opacity: 1 }, { opacity: 0, ease: "power1.in", duration: 0.19 }, 0.42)
          .fromTo(
            screen,
            { clipPath: `inset(${y}px ${x2}px ${y2}px ${x}px)` },
            { clipPath: `inset(${head}px 0px 0px 0px)`, duration: 0.79, ease: "power2.inOut" },
            0.21,
          )
          .fromTo(
            im,
            { "--travel": 0, x: (x - x2) / 2, y: (y - y2) / 2, scale },
            { "--travel": 1, x: 0, y: lift, scale: 1, duration: 0.79, ease: "power2.inOut" },
            0.21,
          );
      }, root);
    }
    root.dataset.ready = "true";
    if (started) refresh();
  }
  function queue() {
    if (!raf) raf = requestAnimationFrame(refresh);
  }
  function restore() {
    const n = Number(location.hash.match(/^#s(\d+)$/)?.[1]);
    if (n > 0 && n <= sections.length)
      window.scrollTo({ top: positions[n - 1], behavior: "instant" });
    refresh();
  }
  measure();
  started = true;
  restore();
  const resize = new ResizeObserver(measure);
  resize.observe(root);
  if (pin) resize.observe(pin);
  if (slot) resize.observe(slot);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("hashchange", restore);
  reduced.addEventListener("change", measure);
  return () => {
    context?.revert();
    resize.disconnect();
    window.removeEventListener("scroll", queue);
    window.removeEventListener("hashchange", restore);
    reduced.removeEventListener("change", measure);
    if (raf) cancelAnimationFrame(raf);
  };
}
