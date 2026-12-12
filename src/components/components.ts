import { z } from "zod"

export const Schema_Part = z.object({
    id: z.string(),
    type: z.literal("part"),
    size_w: z.number(),
    size_h: z.number(),
    classes: z.array(z.string()),
    content: z.string(),
    vars: z.record(z.string(), z.string()) // CSS variables
})

export const Schema_Compartment = z.object({
    id: z.string(),
    type: z.enum(["master", "branch"]),
    direction: z.enum(["row", "column"]),
    size_w: z.number(), // Portion if branch, rem if master
    size_h: z.number(),
    classes: z.array(z.string()),
    vars: z.record(z.string(), z.string()),
    get children() {return Schema_Children}
})

export const Schema_Children = z.array(z.union([Schema_Compartment, Schema_Part]));

export type Part = z.infer<typeof Schema_Part>;
export type Compartment = z.infer<typeof Schema_Compartment>;
export type Children = z.infer<typeof Schema_Children>;
export type Node = Compartment | Part;
export type Direction = "column"|"row";


export function validate_children_alloc(
    node: Compartment,
    recursive: boolean = false
): Boolean {
    const picked = node.direction === "column" ? "size_h" : "size_w"
    const totalloc = node.children.reduce((acc, curr) => acc + curr[picked], 0)

    if (node.children.length > 0 && Math.abs(totalloc - 100) > 1e-6) { // You know... that weird 0.2 + 0.1
        return false
    }

    if (!recursive) return true;

    return node.children.every(
        (child) => child.type === "part" || validate_children_alloc(child, true)
    );
}


export function create_part(
    size_w: number,
    size_h: number,
    content: string = "",
    classes: string[] = [],
    vars: Record<string, string> = {},
    id?: string
): Part {
    id = id ?? crypto.randomUUID();
    // size_h = size_h ?? size_w;
    return {content, classes, vars, id, size_h, size_w, type: "part"};
}

export function create_compartment(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    children: Children = [],
    classes: string[] = [],
    type: "master"|"branch" = "branch",
    vars: Record<string, string> = {},
    id?: string
): Compartment {
    id = id ?? crypto.randomUUID();
    
    const node: Compartment = {type: type, size_w, size_h, direction, children, id, classes, vars};
    if (!validate_children_alloc(node, true)) {
       throw new Error("Non-standard portion allocation while creating");
    }

    return node;
}


export function size_of(id: string): DOMRect|undefined {
    const el = document.querySelector(`[data-id="${id}"]`);
    // console.log(id, el);
    return el?.getBoundingClientRect();
}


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
    const children = parent.children.flatMap((child): Children => {
        if (child.id !== id) {
            return [child.type === "part" ? child : split_node(child, id, dir, at_after, factory)]; // Recursive
        }

        const s = dir === "row" ? "size_w" : "size_h";
        const pair = (a: Node, b: Node) => at_after ? [a, b] : [b, a];

        if (dir === parent.direction) {
            const half = child[s] / 2;
            return pair(
                {...child, [s]: half},
                {...factory(), size_w: child.size_w, size_h: child.size_h, [s]: half}
            );
        }

        const halves = { size_w: 100, size_h: 100, [s]: 50 };
        return [
            create_compartment(
                child.size_w,
                child.size_h,
                dir,
                pair({...child, ...halves}, {...factory(), ...halves})
            )];
    });

    return {...parent, children};
}


export function merge_nodes(
    parent: Compartment,
    del_id: string,
    stay_id?: string
): Compartment {
    if (stay_id === undefined) {
        const owner = find_parent(parent, del_id);
        if (!owner || owner.children.length < 2) return parent;

        const del_idx = owner.children.findIndex((child) => child.id === del_id);
        stay_id = owner.children[del_idx ? del_idx - 1 : 1].id;
    }

    const stay = parent.children.find((child) => child.id === stay_id);
    const del = parent.children.find((child) => child.id === del_id);

    if (stay && del && stay !== del) {
        const s = parent.direction === "row" ? "size_w" : "size_h";
        const children = parent.children.filter(
            (child) => child !== del
        ).map(
            (child) => child === stay ? {
                ...child,
                [s]: stay[s] + del[s]
            } : child
        );

        return {...parent, children};
    }

    const children = parent.children.map((child) => {
        if (child.type === "part") return child;
        const merged = merge_nodes(child, del_id, stay_id);

        if (child.children.length > 1 && merged.children.length === 1) {
            return {
                ...merged.children[0],
                size_w: child.size_w,
                size_h: child.size_h
            };
        }

        return merged;
    })

    return {...parent, children};
}


export function resize_pair(
    parent: Compartment,
    a_id: string,
    b_id: string,
    new_a_por: number
): Compartment {
    const a = parent.children.find((child) => child.id === a_id);
    const b = parent.children.find((child) => child.id === b_id);

    if (a && b && a !== b) {
        const s = parent.direction === "row" ? "size_w" : "size_h";
        const total = a[s] + b[s];

        if (new_a_por <= 0 || new_a_por >= total) {
            throw new Error("Non-standard portion allocation while resizing");
        }

        const children = parent.children.map((child) => (
            child.id === a.id ? {...child, [s]: new_a_por} :
            child.id === b.id ? {...child, [s]: total - new_a_por} :
            child
        ));

        return {...parent, children};
    }

    const children = parent.children.map((child) => (
        child.type === "part" ? child : resize_pair(child, a_id, b_id, new_a_por)
    ));

    return {...parent, children};
}