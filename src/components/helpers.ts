export function clamp(
    value: number,
    min: number,
    max: number
): number {
    return Math.min(Math.max(value, min), max);
}

export function size_of(id: string): DOMRect|undefined {
    const el = document.querySelector(`[data-id="${id}"]`);
    // console.log(id, el);
    return el?.getBoundingClientRect();
}