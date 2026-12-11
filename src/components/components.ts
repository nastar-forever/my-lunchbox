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
    append: boolean,
    factory: () => Part
): Compartment {
    const children = parent.children.flatMap((child): Children => {
        if (child.id !== id) {
            return [child.type === "part" ? child : split_node(child, id, dir, append, factory)]; // Recursive
        }

        const s = dir === "row" ? "size_w" : "size_h";
        const pair = (a: Node, b: Node) => append ? [a, b] : [b, a];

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