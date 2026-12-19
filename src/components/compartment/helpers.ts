import { type Edge } from "../typed/finder";
import { size_of, clamp } from "../helpers";
import type { CompartmentOverrides } from "../typed/compartment";

export const EDIT_WRAP_CLASS = "editwrap"

export interface ResizeProfile {
    a_id: string,
    a_por: number,
    start: number,
    px_per_portion: number,
    b_id: string,
    total_por: number,
    min_por: number
}

export function create_resize_profile(
    axis: number, // clientX or clientY
    edge: Edge,
    forward: boolean,
    min_px: number = 20
): ResizeProfile | null {
    const [a, b] = forward ? [edge.node, edge.neighbour] : [edge.neighbour, edge.node];

    const s1 = edge.parent.direction === "row" ? "size_w" : "size_h";
    const s2 = edge.parent.direction === "row" ? "width": "height";

    // console.log(a);
    // console.log(size_of(a.id));
    // console.log(document.querySelector(`[data-id="${a.id}]`))

    const total_por = a[s1] + b[s1];
    const px_per_portion = (size_of(a.id)![s2] + size_of(b.id)![s2]) / total_por;
    const min_por = min_px / px_per_portion;

    if (total_por < 2 * min_por) return null;

    return {
        a_id: a.id,
        b_id: b.id,
        start: axis,
        a_por: a[s1],
        total_por,
        px_per_portion,
        min_por
    };
}

export function calc_new_a_portion(
    axis: number,
    profile: ResizeProfile
): number {
    const delta_por = (axis - profile.start) / profile.px_per_portion;
    return clamp(profile.a_por + delta_por, profile.min_por, profile.total_por - profile.min_por);
}


export function calc_shared_new_a_portions( /// DON'T ASK ME HOW THIS WORKS.
    axis: number,
    profiles: ResizeProfile[]
): number[] {
    const delta = (axis - profiles[0].start) / profiles[0].px_per_portion;
    const lowest_d = Math.max(...profiles.map((prof) => prof.min_por - prof.a_por));
    const highest_d = Math.min(...profiles.map((prof) => prof.total_por - prof.min_por - prof.a_por));
    const clamped_d = clamp(delta, lowest_d, highest_d);
    return profiles.map((prof) => prof.a_por + clamped_d);
}


export function overrides_to_vars(override: CompartmentOverrides): Record<string, string> {
    const vars: Record<string, string> = {};

    if (override.depth !== undefined) vars["lunchbox-depth"] = `${override.depth}rem`;
    if (override.gap !== undefined) vars["lunchbox-gap"] = `${override.gap}rem`;
    if (override.rounding !== undefined) vars["lunchbox-border-radius"] = `${override.rounding}rem`;
    if (override.wall_color !== undefined) vars["lunchbox-color"] = override.wall_color;
    if (override.compartment_color !== undefined) vars["lunchbox-2nd-color"] = override.compartment_color;
    
    return vars;
}