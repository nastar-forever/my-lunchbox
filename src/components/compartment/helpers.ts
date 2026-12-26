import { type Edge } from "../typed/finder";
import { size_of, clamp } from "../../helpers";
import type { Node } from "../typed/compartment";
import { COMPARTMENT_DEFAULT_PROPS } from "../typed/interface";


export const WRAP_VARS = ["lunchbox-color", "lunchbox-border-radius"]; // vars that should live on .compawrap
export const EDIT_WRAP_CLASS = "editwrap"

export interface ResizeProfile {
    a_ids: string[];
    b_ids: string[];
    a_por: number;
    b_por: number;
    total_por: number;
    a_min: number;
    b_min: number;
    start: number;
    px_per_portion: number;
}

export function create_resize_profile(
    axis: number, // clientX or clientY
    edge: Edge,
    group: Node[] = [],
    group_is_a: boolean,
    min_px: number = 20
): ResizeProfile | null {
    const s1 = edge.parent.direction === "row" ? "size_w" : "size_h";
    const s2 = edge.parent.direction === "row" ? "width" : "height";

    const a_nodes = group_is_a && group.length ? group : [edge.node];
    const b_nodes = !group_is_a && group.length ? group : [edge.neighbour];

    const por = (nodes: Node[]) => nodes.reduce((acc, node) => acc + node[s1], 0);
    const px = (nodes: Node[]) => nodes.reduce((acc, node) => acc + size_of(node.id)![s2], 0);

    const a_por = por(a_nodes);
    const b_por = por(b_nodes);
    const total_por = a_por + b_por;
    const px_per_portion = (px(a_nodes) + px(b_nodes)) / total_por;
    const min_por = min_px / px_per_portion;
    const min_total =
        (nodes: Node[], total: number) => Math.min(
            total,
            total * min_por / Math.min(...nodes.map((node) => node[s1]))
        );

    const a_min = min_total(a_nodes, a_por);
    const b_min = min_total(b_nodes, b_por);
    if (total_por < a_min + b_min) return null;

    return {
        a_por, b_por, total_por, a_min, b_min, px_per_portion,

        a_ids: a_nodes.map((n) => n.id),
        b_ids: b_nodes.map((n) => n.id),
        start: axis,
    };
}

export function calc_new_a_portion(
    axis: number,
    profile: ResizeProfile
): number {
    const delta_por = (axis - profile.start) / profile.px_per_portion;
    return clamp(profile.a_por + delta_por, profile.a_min, profile.total_por - profile.b_min);
}


export function calc_shared_new_a_portions( /// DON'T ASK ME HOW THIS WORKS.
    axis: number,
    profiles: ResizeProfile[]
): number[] {
    const delta = (axis - profiles[0].start) / profiles[0].px_per_portion;
    const lowest_d = Math.max(...profiles.map((prof) => prof.a_min - prof.a_por));
    const highest_d = Math.min(...profiles.map((p) => p.total_por - p.b_min - p.a_por));
    const clamped_d = clamp(delta, lowest_d, highest_d);
    return profiles.map((prof) => prof.a_por + clamped_d);
}


export function overrides_to_vars(node: Node): Record<string, string> {
    if (node.type === "branch") return {};
    const is_master = node.type === "master";
    const vars: Record<string, string> = {};

    const inherits = !is_master && (node.properties.inherit_master ?? COMPARTMENT_DEFAULT_PROPS.inherit_master);
    if (!inherits) {
        const p = { ...COMPARTMENT_DEFAULT_PROPS, ...node.properties };
        vars["lunchbox-depth"] = `${p.depth}rem`;
        vars["lunchbox-border-radius"] = `${p.rounding}rem`;
        vars["lunchbox-color"] = p.wall_color;
        vars["lunchbox-2nd-color"] = p.compartment_color;
        if (is_master) vars["lunchbox-gap"] = `${p.gap}rem`;
    }

    if (node.type === "part") {
        const p = node.properties;
        if (p.sharp_tl) vars["sharp-tl"] = "0px";
        if (p.sharp_tr) vars["sharp-tr"] = "0px";
        if (p.sharp_br) vars["sharp-br"] = "0px";
        if (p.sharp_bl) vars["sharp-bl"] = "0px";
    }
    return vars;
}