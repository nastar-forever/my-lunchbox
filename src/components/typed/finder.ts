import { type Compartment, type CompartmentProperties, type Node } from "./compartment";
import { COMPARTMENT_DEFAULT_PROPS } from "./interface";
import type { PartSpan } from "./part";

export type Direction = "column"|"row";


export interface Edge {
    parent: Compartment;
    node: Node;
    neighbour: Node;
};

export function find_edge(
    root: Compartment,
    id: string,
    dir: Direction,
    at_after: boolean
): Edge|null {
    const path = find_path(root, id) ?? [];

    for (let i = path.length - 1; i > 0; i--) {
        const parent = path[i - 1] as Compartment;
        if (parent.direction !== dir) continue;

        const idx = parent.children.indexOf(path[i]);
        const neighbour = parent.children[idx + (at_after ? 1 : -1)];
        if (neighbour) return {parent, node: path[i], neighbour: neighbour};
    }

    return null;
}


export function find_path(node: Node, id: string): Node[] | null {
    if (node.id === id) return [node];
    if (node.type === "part") return null;

    for (const child of node.children) {
        const path = find_path(child, id);
        if (path) return [node, ...path];
    }

    return null;
}


export function find_node(
    parent: Compartment,
    id: string
): Node | null {
    const path = find_path(parent, id);
    return path ? path[path.length - 1] : null;
}


export function find_parent(node: Compartment, id: string): Compartment | null {
    const in_self = node.children.find((child) => child.id === id);
    if (in_self) return node;

    for (const child of node.children) {
        if (child.type === "part") continue;
        
        const found = find_parent(child, id);
        if (found) return found;
    }

    return null;
}

export function find_actual_props(parent: Compartment, id: string): CompartmentProperties {
    return (find_path(parent, id) ?? []).reduce(
        (acc, node) => node.type === "part" ? acc : {
            ...acc,
            ...node.properties
        },

        COMPARTMENT_DEFAULT_PROPS
    )
}



export function find_anchoring(root: Compartment): Record<string, PartSpan> { /// ONLY WORKS FOR CURRENT SPECIFIC GRID-LIKE
    const groups: Record<string, PartSpan> = {};
    const seen: Record<string, {row_addr: number, col_addr: number}> = {};

    for (const [ir, r] of root.children.entries()) {
        const row = r as Compartment;

        for (const [ic, col] of row.children.entries()) {
            if (col.type !== "part") continue;

            if (col.content.type === "reference") {
                if (!(col.content.anchor_id in groups)) {
                    const ref = seen[col.content.anchor_id];

                    groups[col.content.anchor_id] = {
                        row_addr: ref.row_addr,
                        col_addr: ref.col_addr,
                        cols: 1,
                        rows: 1
                    }
                }

                const g = groups[col.content.anchor_id]
                g.rows = Math.max(g.rows, ir - g.row_addr + 1);
                g.cols = Math.max(g.cols, ic - g.col_addr + 1);

            } else {
                seen[col.id] = {
                    row_addr: ir,
                    col_addr: ic
                }
            }
        }
    }

    return groups;
}



export function span_formula(
    nodes: Node[],
    idx: number,
    sel: "size_w"|"size_h",
    collapsed_cells: number = 1
): Record<"--start"|"--size", string> {
    const taken_portions = nodes // 0.01-1 instead of 1-100
        .slice(0, idx)
        .reduce((acc, node) => acc + node[sel], 0) / 100;
    const covered = nodes
        .slice(idx, idx + collapsed_cells)
        .reduce((acc, nodes) => acc + nodes[sel], 0) / 100;

    const free_formula = `(100% - 2rem - (${nodes.length - 1} * var(--lunchbox-gap)))`;
    return {
        "--start": `calc(1rem + (${free_formula} * ${taken_portions}) + (${idx} * var(--lunchbox-gap)))`,
        "--size": `calc(${free_formula} * ${covered} + var(--lunchbox-gap) * ${collapsed_cells - 1})`
    };
}


export type SpanStyle = Record<"--start-x"|"--start-y"|"--size-x"|"--size-y", string>

export function find_span(root: Compartment, group: PartSpan): SpanStyle {
    const horizontal = span_formula(
        (root.children[group.row_addr] as Compartment).children,
        group.col_addr,
        "size_w",
        group.cols
    )

    const vertical = span_formula(
        root.children,
        group.row_addr,
        "size_h",
        group.rows
    )

    return {
        "--start-x": horizontal["--start"],
        "--start-y": vertical["--start"],
        "--size-x": horizontal["--size"],
        "--size-y": vertical["--size"]
    }
}