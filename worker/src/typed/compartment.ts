import { z } from "zod";

import { Schema_Part, Schema_Cell, type Part } from "./part";
import { Schema_CompartmentOverrides } from "./properties";
import { find_anchoring } from "./finder";

export const MIN_POR = 2;
const MAX_COLUMN = 16;
const MAX_ROW = 11;

export const Schema_Compartment = z.object({
    id: z.string(),
    type: z.enum(["master", "branch"]),
    direction: z.enum(["row", "column"]),
    size_w: z.number().min(0).max(100), // Portion if branch, rem if master
    size_h: z.number().min(0).max(100),
    classes: z.array(z.string()),
    vars: z.record(z.string(), z.string()),
    properties: Schema_CompartmentOverrides,
    get children() {return Schema_Children}
})

export const Schema_Children = z.array(z.union([Schema_Compartment, Schema_Part])).max(MAX_COLUMN);
export const Schema_Node = z.union([Schema_Compartment, Schema_Part]);

export const Schema_Row = Schema_Compartment.extend({
    type: z.literal("branch"),
    direction: z.literal("row"),
    classes: z.array(z.string()).max(0),
    vars: z.strictObject({}),
    children: z.array(Schema_Cell).min(1).max(MAX_COLUMN)
})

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

function pos_before(row: Compartment, col: number) {
    return row.children.slice(0, col).reduce((acc, part) => acc + part.size_w, 0);
}

export const Schema_Master = Schema_Compartment.extend({
    type: z.literal("master"),
    direction: z.literal("column"),
    size_w: z.number().min(70).max(70),
    size_h: z.number().min(50).max(50),
    classes: z.array(z.string()).max(0),
    vars: z.strictObject({}),
    children: z.array(Schema_Row).min(1).max(MAX_ROW),
}).superRefine((master, ctx) => {
    const fail = (message: string) => ctx.addIssue({code: "custom", message});
    const rows = master.children;

    if (rows.some((row) => row.children.length !== rows[0].children.length)) {
        return fail("Uneven column!")
    }
    if (!validate_children_alloc(master, true)) return fail("Non-standard portion allocation");

    const parts = rows.flatMap((row) => row.children);
    const ids = [
        master.id,
        ...rows.map((row) => row.id),
        ...parts.map((part) => part.id)
    ];

    if (new Set(ids).size !== ids.length) return fail("Duplicate ID detected");

    const by_id = new Map(parts.map((part) => [part.id, part]));
    
    for (const part of parts) {
        if (part.content.type !== "reference") continue;

        const anchor = by_id.get(part.content.anchor_id);
        if (!anchor || anchor.content.type === "reference") return fail("Bad anchor");
    }

    for (const [aid, span] of Object.entries(find_anchoring(master))) {
        const cells = rows
            .slice(span.y_addr, span.y_addr + span.y_rows)
            .flatMap((row) => row.children.slice(span.x_addr, span.x_addr + span.x_cols));
        
        const ok = cells.every((cell) => (
            cell.id === aid || (cell.content.type === "reference" && cell.content.anchor_id === aid)
        ));

        const spanned = rows.slice(span.y_addr, span.y_addr + span.y_rows);
        const aligned = [span.x_addr, span.x_addr + span.x_cols].every((col) => {
            const target = pos_before(spanned[0], col);
            return spanned.every((row) => (
                Math.abs(pos_before(row, col) - target) < 1e-6
            ))
        })

        if (!ok || !aligned) return fail("Bad merge");
    }
})

export type Compartment = z.infer<typeof Schema_Compartment>;
export type Children = z.infer<typeof Schema_Children>;
export type Node = z.infer<typeof Schema_Node>;
export type Master = z.infer<typeof Schema_Master>;