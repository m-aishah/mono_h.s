export const READY_EVENT = "mono:ready";

export async function announceReady() {
  await document.fonts.ready;
  window.dispatchEvent(new Event(READY_EVENT));
}
