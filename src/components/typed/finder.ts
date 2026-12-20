import { type Compartment, type Node } from "./compartment";
import type { CompartmentProperties } from "./properties";
import { COMPARTMENT_DEFAULT_PROPS } from "./interface";
import type { Part, PartSpan } from "./part";

export type Direction = "column"|"row";


export interface Edge {
    parent: Compartment
    node: Node
    neighbour: Node
}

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

export function find_actual_props(root: Compartment, id: string): CompartmentProperties {
    const node = find_node(root, id) ?? root;
    const inherits = node.type !== "master"
        && (node.properties.inherit_master ?? COMPARTMENT_DEFAULT_PROPS.inherit_master);
    const source = inherits ? root : node;

    const d = COMPARTMENT_DEFAULT_PROPS;
    const own = node.properties;
    return {
        ...d,
        ...source.properties,
        inherit_master: inherits,
        sharp_tl: own.sharp_tl ?? d.sharp_tl,
        sharp_tr: own.sharp_tr ?? d.sharp_tr,
        sharp_br: own.sharp_br ?? d.sharp_br,
        sharp_bl: own.sharp_bl ?? d.sharp_bl,
    };
}


interface Bound {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
}

export function find_anchoring(root: Compartment): Record<string, PartSpan> { /// ONLY WORKS FOR CURRENT SPECIFIC GRID-LIKE
    const bounds: Record<string, Bound> = {};
    const children = root.children as Compartment[];

    const extend = (id: string, x: number, y: number) => {
        const bound = bounds[id]
        if (!bound) {
            bounds[id] = {
                x0: x,
                y0: y,
                x1: x,
                y1: y
            }
        } else {
            bound.x0 = Math.min(bound.x0, x);
            bound.x1 = Math.max(bound.x1, x);

            bound.y0 = Math.min(bound.y0, y);
            bound.y1 = Math.max(bound.y1, y);
        }
    }

    children.forEach((child, yidx) => {
        child.children.forEach((part, xidx) => {
            if (part.type === "part" && part.content.type === "reference") {
                extend(part.content.anchor_id, xidx, yidx);
            }
        })
    })

    for (const id of Object.keys(bounds)) {
        const addr = find_address(root, id);
        if (addr) extend(id, addr.x_addr, addr.y_addr);
    }

    return Object.fromEntries(
        Object.entries(bounds).map(([id, bound]) => [
            id, {
                x_addr: bound.x0,
                y_addr: bound.y0,
                x_cols: bound.x1 - bound.x0 + 1,
                y_rows: bound.y1 - bound.y0 + 1
            }
        ])
    )
}


export function find_anchoring_nodes(
    root: Compartment,
    anchor_id: string,
    anchoring: Record<string, PartSpan>,
    include_anchor = true
): Node[] | null { /// ONLY WORKS WITH THE CURRENT GRID-LIKE HIERARCHY
    if (!(anchor_id in anchoring)) return null;
    const g = anchoring[anchor_id];

    const nodes = (
        (root.children.slice(g.y_addr, g.y_addr + g.y_rows) as Compartment[])
        .flatMap((row) => (
            row.children.slice(g.x_addr, g.x_addr + g.x_cols)
        ))
    );

    return include_anchor ? nodes : nodes.filter((node) => node.id !== anchor_id);
}


export function find_group_edges(
    root: Compartment,
    span: PartSpan,
    dir: Direction,
    forward: boolean
): Edge[] {
    const children = root.children as Compartment[];

    if (dir === "column") {
        const node = children[
            forward
            ? span.y_addr + span.y_rows - 1
            : span.y_addr
        ]

        const neighbour = children[
            forward
            ? span.y_addr + span.y_rows
            : span.y_addr - 1
        ]

        return neighbour ? [{
            parent: root,
            node,
            neighbour
        }] : [];
    }

    const a_idx =
        forward
        ? span.x_addr + span.x_cols - 1
        : span.x_addr;
    const b_idx = forward ? a_idx + 1 : a_idx - 1;

    return children.slice(span.y_addr, span.y_addr + span.y_rows).flatMap((row) => {
        const neighbour = row.children[b_idx];
        return neighbour ? [{
            parent: row,
            node: row.children[a_idx],
            neighbour
        }] : []
    })
}


export function find_group_neighbours(
    root: Compartment,
    span: PartSpan,
    dir: Direction,
    forward: boolean
): Part[] {
    const edges = find_group_edges(root, span, dir, forward);
    if (dir === "row") return edges.map((edge) => edge.neighbour as Part);

    const row = edges[0]?.neighbour as Compartment | undefined;
    return (
        row?.children.slice(span.x_addr, span.x_addr + span.x_cols) ?? []
    ) as Part[]
}

export function find_address(
    root: Compartment,
    id: string
): Record<"x_addr"|"y_addr", number>|null {
    const children = root.children as Compartment[];
    const y_addr = children.findIndex((child) => child.children.some((part) => part.id === id));
    
    if (y_addr < 0) return null;
    const x_addr = children[y_addr].children.findIndex((part) => part.id === id); 
    return {y_addr, x_addr};
}

export function find_part_neighbour(
    root: Compartment,
    id: string,
    dir: Direction,
    forward: boolean
): Part|null {
    const address = find_address(root, id);
    if (address === null) return null;

    return find_group_neighbours(
        root,
        {
            ...address,
            x_cols: 1,
            y_rows: 1
        },
        dir, forward
    )[0] ?? null;
}


export function find_linked_edges(
    root: Compartment,
    spans: PartSpan[],
    edge: Edge
): Edge[] {
    const children = edge.parent.children;
    const first = Math.min(
        children.indexOf(edge.node),
        children.indexOf(edge.neighbour)
    );

    if (edge.parent.direction === "column") {
        return [{
            parent: edge.parent,
            node: children[first],
            neighbour: children[first + 1]
        }];
    }

    const rows = root.children as Compartment[]
    const touching_spans = spans.filter((span) => (
        span.x_addr + span.x_cols - 1 === first || span.x_addr === first + 1
    ));

    const linked_idxs = new Set([rows.findIndex((row) => row.id === edge.parent.id)]);
    let grow = true;

    while (grow) {
        grow = false;

        for (const tspan of touching_spans) {
            const covered = Array.from(
                {length: tspan.y_rows},
                (_, idx) => tspan.y_addr + idx
            );

            if (!covered.some((c) => linked_idxs.has(c))) continue;
            
            for (const c of covered) {    
                if (!linked_idxs.has(c)) {
                    linked_idxs.add(c);
                    grow = true;
                }
            }
        }
    }


    return [...linked_idxs]
        .sort((a, b) => a - b)
        .flatMap((ridx) => {
            const row = rows[ridx];
            const node = row.children[first];
            const neighbour = row.children[first + 1];
            return node && neighbour ? [{
                parent: row,
                node,
                neighbour
            }] : [];
        })
}


export function span_formula(
    nodes: Node[],
    idx: number,
    sel: "size_w"|"size_h",
    collapsed_cells: number = 1
): Record<"--start"|"--size", string> {
    const portion = (from: number, to: number) =>
        nodes.slice(from, to)
        .reduce((acc, node) => acc + node[sel], 0) / 100;
    
    const taken = portion(0, idx);
    const covered = portion(idx, idx + collapsed_cells);
    
    const gap = "var(--lunchbox-gap)"
    const inner = "(100% - 2rem)";

    if (sel === "size_w") {
        const free = `(${inner} - 2 * ${nodes.length} * ${gap})`
        return {
            "--start": `calc(1rem + ${free} * ${taken} + ${2 * idx + 1} * ${gap})`,
            "--size": `calc(${free} * ${covered} + ${2 * (collapsed_cells - 1)} * ${gap})`
        };
    }

    return {
        "--start": `calc(1rem + ${inner} * ${taken} + ${gap})`,
        "--size": `calc(${inner} * ${covered} - 2 * ${gap})`
    }
}


export type SpanStyle = Record<"--start-x"|"--start-y"|"--size-x"|"--size-y", string>

export function find_span(root: Compartment, group: PartSpan): SpanStyle {
    const horizontal = span_formula(
        (root.children[group.y_addr] as Compartment).children,
        group.x_addr,
        "size_w",
        group.x_cols
    )

    const vertical = span_formula(
        root.children,
        group.y_addr,
        "size_h",
        group.y_rows
    )

    return {
        "--start-x": horizontal["--start"],
        "--start-y": vertical["--start"],
        "--size-x": horizontal["--size"],
        "--size-y": vertical["--size"]
    }
}