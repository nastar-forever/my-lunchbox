import { produce } from "immer";

import { type Part, type PartContent, type PartSpan } from "./part";
import { type Direction, type Edge, find_address, find_linked_edges, find_node, find_parent } from "./finder";
import { create_compartment, MIN_POR, type Compartment, type Node } from "./compartment";
import type { CompartmentOverrides } from "./properties";


export function split_node(
    parent: Compartment,
    id: string,
    dir: Direction,
    at_after: boolean,
    factory: () => Part
): Compartment {
    return produce(parent, (draft) => {
        const owner = find_parent(draft, id);
        if (!owner) return;
        const child_idx = owner.children.findIndex((child) => child.id === id);
        const child = owner.children[child_idx];
        
        const s = dir === "row" ? "size_w" : "size_h";
        const pair = (a: Node, b: Node) => at_after ? [a, b] : [b, a];

        if (dir === owner.direction) {
            const neue = {...factory(), size_w: child.size_w, size_h: child.size_h};
            const half = child[s] / 2;
            child[s] = half;
            neue[s] = half;

            owner.children.splice(child_idx, 1, ...pair(child, neue))
            return;
        }

        const halves = {
            size_w: 100,
            size_h: 100,
            [s]: 50
        }

        owner.children[child_idx] = create_compartment(
            child.size_w,
            child.size_h,
            dir,
            pair(
                {...child, ...halves},
                {...factory(), ...halves}
            )
        )
    })
}


export function merge_nodes(
    parent: Compartment,
    del_id: string,
    stay_id?: string
): Compartment {
    return produce(parent, (draft) => {
        const owner = find_parent(draft, del_id);
        if (!owner || owner.children.length < 2) return;

        const del_idx = owner.children.findIndex((child) => child.id === del_id);
        const del = owner.children[del_idx];
        const stay = stay_id === undefined
            ? owner.children[del_idx ? del_idx - 1 : 1]
            : owner.children.find((child) => child.id === stay_id);
        
        if (!stay || stay.id === del.id) return;
        const s = owner.direction === "row" ? "size_w" : "size_h";

        stay[s] += del[s]
        owner.children.splice(del_idx, 1);

        if (owner.children.length <= 1 && owner.type !== "master") {
            const grandfather = find_parent(draft, owner.id);
            if (!grandfather) return;

            stay.size_w = owner.size_w;
            stay.size_h = owner.size_h;

            const owner_idx = grandfather.children.findIndex((child) => child.id === owner.id);
            grandfather.children[owner_idx] = stay;
        }
    })
}

export function delete_line(
    root: Compartment,
    anchoring: Record<string, PartSpan>,
    dir: Direction,
    idx: number
): [Compartment, Record<string, PartSpan>] { // root and anchoring
    const s_addr = dir === "row" ? "y_addr" : "x_addr";
    const s_size = dir === "row" ? "y_rows" : "x_cols";

    const new_anchors: Record<string, PartSpan> = {}
    const orphans: [string, PartContent, CompartmentOverrides][] = [];

    for (const [id, span] of Object.entries(anchoring)) {
        if (idx >= span[s_addr] + span[s_size]) {
            new_anchors[id] = span;
            continue

        } else if (idx < span[s_addr]) {
            new_anchors[id] = {
                ...span,
                [s_size]: span[s_size] - 1
            };

            continue
        } else if (span[s_size] === 1) continue;

        new_anchors[id] = {
            ...span,
            [s_size]: span[s_size] - 1
        };

        if (find_address(root, id)?.[s_addr] === idx) {
            const anchor = find_node(root, id) as Part;
            orphans.push([id, anchor.content, anchor.properties]);
        }
    }


    const new_root = produce(root, (draft) => {
        const deletor = (comp: Compartment, sel: "size_h"|"size_w") => {
            const shares = 100 / (100 - comp.children[idx][sel]);
            comp.children.splice(idx, 1);
            comp.children.forEach((child) => {
                child[sel] *= shares;
            })
        }

        if (dir === "row") {
            deletor(draft, "size_h")
        } else {
            (draft.children as Compartment[]).forEach((row) => deletor(row, "size_w"));
        }

        for (const [id, content, properties] of orphans) {
            const span = new_anchors[id];
            const replacer = (draft.children[span.y_addr] as Compartment).children[span.x_addr] as Part;

            replacer.content = content;
            replacer.properties = properties;
            new_anchors[replacer.id] = span;
            delete new_anchors[id];

            for (const row of draft.children as Compartment[]) {
                for (const part of row.children as Part[]) {
                    if (part.content.type === "reference" && part.content.anchor_id === id) {
                        part.content.anchor_id = replacer.id;
                    }
                }
            }
        }

        for (const [id, span] of Object.entries(new_anchors)) {
            if (span.x_cols === 1 && span.y_rows === 1) delete new_anchors[id];
        }
    })

    return [new_root, new_anchors];
}


export function resize_pair(
    parent: Compartment,
    a_id: string,
    b_id: string,
    new_a_por: number
): Compartment {
    return produce(parent, (draft) => {
        const parent = find_parent(draft, a_id);
        const a = parent?.children.find((child) => child.id === a_id);
        const b = parent?.children.find((child) => child.id === b_id);
        if (!parent || !a || !b || a === b) return;

        const s = parent.direction === "row" ? "size_w" : "size_h";
        const total = a[s] + b[s];

        if (new_a_por <= 0 || new_a_por >= total) {
            throw new Error("Non-standard portion allocation while resizing");
        }

        a[s] = new_a_por;
        b[s] = total - new_a_por;
    })
}


export function pos_before(row: Compartment, col: number) {
    return row.children.slice(0, col).reduce((acc, part) => acc + part.size_w, 0);
}

export function align_span(
    root: Compartment,
    spans_registry: PartSpan[],
    span: PartSpan,
    y_row: number
): Compartment | null {
    const parts = (root.children[0] as Compartment).children.length;
    const ref_id = root.children[y_row].id;
    let result = root;

    for (const range of [span.x_addr, span.x_addr + span.x_cols]) {
        if (range <= 0 || range >= parts) continue;
        const target = pos_before(root.children[y_row] as Compartment, range);

        for (let ridx = span.y_addr; ridx < span.y_addr + span.y_rows; ridx++) {
            const row = result.children[ridx] as Compartment;
            const delta = target - pos_before(row, range);
            if (Math.abs(delta) < 1e-6) continue;

            const edge: Edge = {
                parent: row,
                node: row.children[range - 1],
                neighbour: row.children[range]
            };
            const group = find_linked_edges(result, spans_registry, edge);
            if (group.some((edge) => edge.parent.id === ref_id)) return null;

            for (const edge of group) {
                const total = edge.node.size_w + edge.neighbour.size_w;
                const new_a = edge.node.size_w + delta;

                if (new_a < MIN_POR || total - new_a < MIN_POR) return null;
                result = resize_pair(result, edge.node.id, edge.neighbour.id, new_a);
            }
        }
    }

    return result;
}


export function resize_tracks(
    root: Compartment,
    a_ids: string[],
    b_ids: string[],
    new_a_por: number
): Compartment {
    return produce(root, (draft) => {
        const owner = find_parent(draft, a_ids[0]);
        if (!owner) return;

        const pick = (ids: string[]) => ids
            .map((id) => owner.children.find((child) => child.id === id))
            .filter((node): node is Node => !!node);
        const a = pick(a_ids);
        const b = pick(b_ids);

        if (a.length !== a_ids.length || b.length !== b_ids.length) return;

        
        const sel = owner.direction === "row" ? "size_w" : "size_h";
        const sum = (ns: Node[]) => ns.reduce((acc, n) => acc + n[sel], 0);
        const a_por = sum(a);
        const total = a_por + sum(b);


        if (new_a_por <= 0 || new_a_por >= total) {
            throw new Error("Non-standard portion allocation while resizing");
        }

        const ka = new_a_por / a_por;
        const kb = (total - new_a_por) / (total - a_por);
        a.forEach((node) => { node[sel] *= ka; });
        b.forEach((n) => { n[sel] *= kb; });
    });
}