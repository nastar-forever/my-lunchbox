import { produce } from "immer";
import { overrides_to_vars } from "../compartment/helpers";
import { type Compartment, type Node } from "../typed/compartment";
import type { Direction } from "../typed/finder";
import type { PartSpan } from "../typed/part";

export function extract_props(node: Node, extra_classes: string[] = [], extra_styles: React.CSSProperties = {}) {
    const own_vars = overrides_to_vars(node);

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


export interface LineHoverProfile {
    action: "add" | "delete";
    dir: Direction;
    idx: number;
    forward: boolean;
}

export function find_highlights(
    root: Compartment,
    anchoring: Record<string, PartSpan>,
    profile: LineHoverProfile|null
): Record<string, string> {
    const result: Record<string, string> = {};
    if (!profile) return result;

    (root.children as Compartment[]).forEach((row, yidx) => {
        row.children.forEach((part, xidx) => {
            if (part.type !== "part" || part.content.type === "reference") return;

            const span = anchoring[part.id] ?? {
                x_addr: xidx,
                y_addr: yidx,
                x_cols: 1,
                y_rows: 1
            } satisfies PartSpan;

            const start = profile.dir === "row" ? span.y_addr : span.x_addr;
            const size = profile.dir === "row" ? span.y_rows : span.x_cols;
            const end = start + size - 1;

            if (profile.idx < start || profile.idx > end) return;

            if (profile.action === "delete") {
                if (size === 1) result[part.id] = "hl-delete";

            } else if (profile.idx === (profile.forward ? end : start)) {
                const side = profile.dir === "row"
                ? (profile.forward ? "bottom" : "top")
                : (profile.forward ? "right" : "left");

                result[part.id] = "hl-" + side;
            };
        });
    });

    return result;
}