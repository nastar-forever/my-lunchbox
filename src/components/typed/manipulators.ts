import { produce } from "immer";

import { type Part, type PartSpan } from "./part";
import { type Direction, type Edge, find_linked_edges, find_parent } from "./finder";
import { create_compartment, MIN_POR, type Compartment, type Node } from "./compartment";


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


function pos_before(row: Compartment, col: number) {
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