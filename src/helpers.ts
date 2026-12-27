import { useEffect, useState } from "react";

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

export function use_local_storage<T>(key: string, init_val: T) {
    const [value, set_value] = useState<T>(() => {
        try {
            const stored = localStorage.getItem(key);
            return stored !== null ? (JSON.parse(stored) as T) : init_val;

        } catch (err) {
            console.warn(`Failed to load ${key} with error ${err}`);
            return init_val;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {}
    }, [key, value]);

    return [value, set_value] as const;
}