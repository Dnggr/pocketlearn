// After "Next question": the new question takes the place of the old one, but the button that was
// pressed is at its end. On a phone the new one would then start above the screen, and with a
// keyboard or a screen reader the focus would be on a button that is off. So go to its start.
// `box` stays on the page from question to question, and has tabIndex={-1} and the class MOVE_ON.
export const MOVE_ON = "scroll-mt-4 outline-none lg:scroll-mt-24"; // lg: the bar at the top stays there

export function moveOn(box: HTMLElement | null) {
  requestAnimationFrame(() => {
    if (!box?.isConnected) return;
    box.focus({ preventScroll: true });
    const { top } = box.getBoundingClientRect();
    if (top < parseFloat(getComputedStyle(box).scrollMarginTop) || top > window.innerHeight / 2) box.scrollIntoView();
  });
}
