import { clamp } from "../../helpers";
import type { StrictMaster } from "../typed/strictschema";

export function fit_to_screen(el: HTMLElement | null) {
    if (!el) return;

    const y = parseFloat(el.style.getPropertyValue("--y"));
    const height = el.offsetHeight;
    const fits_below = y + height <= window.innerHeight;

    el.style.translate = fits_below ? "none" : `0 -${Math.min(height, y)}px`;
}

export interface GrabProfile {
    offset_x: number; // in pixels
    offset_y: number;
    element: HTMLElement;
}

export function create_grab_profile(event: React.PointerEvent<HTMLElement>): GrabProfile|null {
    const el = event.currentTarget.closest<HTMLElement>(".editmenu-view, .part-creator, .dialogue");
    if (!el) return null;

    const rect = el.getBoundingClientRect();
    const ox = rect.x - event.clientX;
    const oy = rect.y - event.clientY;

    return {
        offset_x: ox,
        offset_y: oy,
        element: el
    }
}


export function start_drag(event: React.PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    event.preventDefault();

    const handle = event.currentTarget;
    handle.setPointerCapture(event.pointerId);

    const profile = create_grab_profile(event);
    if (!profile) return;

    const update_target = (ev: PointerEvent) => {
        const x = clamp(ev.clientX + profile.offset_x, 0, window.innerWidth - profile.element.offsetWidth);
        const y = clamp(ev.clientY + profile.offset_y, 0, window.innerHeight - profile.element.offsetHeight);

        profile.element.style.setProperty("--x", x + "px");
        profile.element.style.setProperty("--y", y + "px");
    }

    update_target(event.nativeEvent);
    profile.element.style.setProperty("translate", "none");

    handle.addEventListener("pointermove", update_target);
    handle.addEventListener("lostpointercapture", () => {
        handle.removeEventListener("pointermove", update_target);
    }, {once: true});
}


export type SavedLunchboxes = Record<string, StrictMaster>
export const SAVED_LUNCHBOXES_KEY = "saved_lunchboxes";