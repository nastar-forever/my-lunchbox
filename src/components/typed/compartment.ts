import { z } from "zod";

import { Schema_Part, type Part } from "./part";

export const MIN_POR = 2;

export const Schema_CompartmentProperties = z.object({
    depth: z.number(), // in rem
    gap: z.number(),
    rounding: z.number(),
    wall_color: z.string().regex(/^#[0-9a-fA-F]{8}$/), // 1st color
    compartment_color: z.string().regex(/^#[0-9a-fA-F]{8}$/) // 2nd color
})
export const Schema_CompartmentOverrides = Schema_CompartmentProperties.partial();

export const Schema_Compartment = z.object({
    id: z.string(),
    type: z.enum(["master", "branch"]),
    direction: z.enum(["row", "column"]),
    size_w: z.number(), // Portion if branch, rem if master
    size_h: z.number(),
    classes: z.array(z.string()),
    vars: z.record(z.string(), z.string()),
    properties: Schema_CompartmentOverrides,
    get children() {return Schema_Children}
})

export const Schema_Children = z.array(z.union([Schema_Compartment, Schema_Part]));

export type CompartmentProperties = z.infer<typeof Schema_CompartmentProperties>;
export type CompartmentOverrides = z.infer<typeof Schema_CompartmentOverrides>;

export type Compartment = z.infer<typeof Schema_Compartment>;
export type Children = z.infer<typeof Schema_Children>;
export type Node = Compartment | Part;

export function create_compartment(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    children: Children = [],
    classes: string[] = [],
    type: "master"|"branch" = "branch",
    vars: Record<string, string> = {},
    properties: CompartmentOverrides = {},
    id?: string
): Compartment {
    id = id ?? crypto.randomUUID();

    const node: Compartment = {
        type: type,
        properties,
        size_w, size_h, direction, children, id, classes, vars
    };

    if (!validate_children_alloc(node, true)) {
       throw new Error("Non-standard portion allocation while creating");
    }

    return node;
}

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