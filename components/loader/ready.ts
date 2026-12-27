export const READY_EVENT = "mono:ready";

const LONGEST_FONT_WAIT = 3000;

export async function announceReady() {
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, LONGEST_FONT_WAIT)),
  ]);
  window.dispatchEvent(new Event(READY_EVENT));
}
