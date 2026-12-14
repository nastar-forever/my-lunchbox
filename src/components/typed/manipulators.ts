import { produce } from "immer";

import { type Part } from "./part";
import { type Direction, find_parent } from "./finder";
import { validate_children_alloc, create_compartment, type Compartment, type Node } from "./compartment";


export function map_node(
    node: Node,
    id: string,
    change: (node: Node) => Node
): Node {
    if (node.id === id) return change(node);
    if (node.type === "part") return node;
    
    return {
        ...node,
        children: node.children.map((child) => map_node(child, id, change))
    };
}


export function update_node(
    node: Node,
    id: string,
    change: (node: Node) => Node,
    validate: boolean = true
) {
    const updated = map_node(node, id, change);

    if (validate && updated.type !== "part" && !validate_children_alloc(updated, true)) {
        throw new Error("Non-standard portion allocation while updating");
    }

    return updated;
}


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

        if (owner.children.length <= 1) {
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