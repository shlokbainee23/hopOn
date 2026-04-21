import gsap from "gsap";

/**
 * Per-slide entry: [data-enter] stagger + optional .slide-photo scale fade.
 */
function resolveSlideContentRoot(slideRoot: HTMLElement): HTMLElement {
  const inner = slideRoot.querySelector<HTMLElement>(":scope > .hlm-slide");
  return inner ?? slideRoot;
}

export function triggerSlideEntry(slideRoot: HTMLElement | null) {
  if (!slideRoot) return;
  const root = resolveSlideContentRoot(slideRoot);
  const isHero = root.classList.contains("hlm-hero");
  const els = root.querySelectorAll<HTMLElement>("[data-enter]");
  if (els.length) {
    gsap.killTweensOf(els);
    gsap.fromTo(
      els,
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: isHero ? 0.06 : 0.07,
        ease: "power2.out",
        delay: isHero ? 0.05 : 0.08,
        overwrite: "auto",
      },
    );
  }
  const photo = root.querySelector<HTMLElement>(".slide-photo");
  if (photo) {
    gsap.killTweensOf(photo);
    gsap.fromTo(
      photo,
      { opacity: 0, scale: isHero ? 1.02 : 1.03 },
      {
        opacity: 1,
        scale: 1,
        duration: isHero ? 1.35 : 1.05,
        ease: "power2.out",
        overwrite: "auto",
      },
    );
  }
}
