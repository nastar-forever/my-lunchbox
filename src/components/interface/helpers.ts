export function fit_to_screen(el: HTMLElement | null) {
    if (!el) return;

    const y = parseFloat(el.style.getPropertyValue("--y"));
    const height = el.offsetHeight;
    const fits_below = y + height <= window.innerHeight;

    el.style.translate = fits_below ? "none" : `0 -${Math.min(height, y)}px`;
}