import { z } from "zod"

export const Schema_Part = z.object({
    id: z.string(),
    type: z.literal("part"),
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


export function create_part(
    content: string = "",
    classes: string[] = [],
    vars: Record<string, string> = {},
    id?: string
): Part {
    if (id === undefined) {
        id = crypto.randomUUID();
    }

    return {content, classes, vars, id, type: "part"};
}

export function create_component(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    children: Children = [],
    classes: string[] = [],
    vars: Record<string, string> = {},
    type: "master"|"branch" = "branch",
    id?: string
): Compartment {
    if (id === undefined) {
        id = crypto.randomUUID();
    }
    return {type: type, size_w, size_h, direction, children, id, classes, vars}
}


export function update_node(
    node: Node,
    id: string,
    change: (c: Node) => Node
): Node {
    if (node.id === id) return change(node);
    if (node.type === "part") return node;

    return {
        ...node,
        children: node.children.map(
            (child) => update_node(child, id, change)
        )
    }
}