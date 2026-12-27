export const INTRO_SEEN_KEY = "digdays-intro-seen";

/**
 * Runs inline in <head>, before first paint, so the homepage links never flash
 * on screen ahead of the intro. Kept out of intro.tsx because the root layout
 * is a server component and needs the plain string.
 */
export const INTRO_BOOT_SCRIPT = `try{if(location.pathname==="/"&&!sessionStorage.getItem("${INTRO_SEEN_KEY}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="pending"}catch(e){}`;
