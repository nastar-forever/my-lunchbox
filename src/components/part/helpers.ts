import { produce } from "immer";
import { overrides_to_vars } from "../compartment/helpers";
import { type Node } from "../typed/compartment";
import type { Direction } from "../typed/finder";
import type { PartSpan } from "../typed/part";

export function extract_props(node: Node, extra_classes: string[] = [], extra_styles: React.CSSProperties = {}) {
    const own_vars = node.type === "part" ? {} : overrides_to_vars(node.properties);

    return {
        className: node.classes.concat(extra_classes).join(" "),
        style: {
            ...Object.fromEntries(
                Object.entries({...own_vars, ...node.vars}).map(([key, val]) => [`--${key}`, val])
            ),
            ...extra_styles
        } as React.CSSProperties,
        
        "data-id": node.id
    };
}

export function size_vars(node: Node): React.CSSProperties {
    const unit = node.type === "master" ? "rem" : "%"

    return {
        "--width": node.size_w + unit,
        "--height": node.size_h + unit
    } as React.CSSProperties;
}

export function shift_anchoring(
    old: Record<string, PartSpan>,
    dir: Direction,
    at: number
) {
    const addr = dir === "row" ? "y_addr" : "x_addr";
    const size = dir === "row" ? "y_rows" : "x_cols";

    return produce(old, (draft) => {
        for (const span of Object.values(draft)) {
            if (at <= span[addr]) span[addr] += 1;
            else if (at < span[addr] + span[size]) span[size] += 1;
        }
    });
}

export const C_COMPARTMENT = ["compartment"]; // c = classes
export const C_PART = ["part"]