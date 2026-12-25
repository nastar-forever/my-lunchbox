import z from "zod";
import { Schema_PartContent, Schema_PartSpan } from "./part";
import { Schema_CompartmentOverrides } from "./properties";
import { Schema_Compartment, validate_children_alloc } from "./compartment";
import { find_anchoring } from "./finder";
import { pos_before } from "./manipulators";

export const MIN_POR = 2;

// Curated from trial and errors
export const MAX_COLUMN = 16;
export const MAX_ROW = 11;

export const Schema_StrictPart = z.object({
    id: z.string(),
    type: z.literal("part"),
    size_w: z.number().min(0).max(100),
    size_h: z.number().min(0).max(100),
    classes: z.array(z.literal("editable")).max(1),
    content: Schema_PartContent,
    vars: z.strictObject({}), // CSS variables
    span: Schema_PartSpan.optional(), // Mark a part as anchor

    properties: Schema_CompartmentOverrides
});

export const Schema_Cell = Schema_StrictPart.omit({span: true});


export const Schema_StrictCompartment = Schema_Compartment.extend({
    get children() {return Schema_StrictChildren;}
})

export const Schema_StrictChildren = z.array(z.union([
    Schema_StrictCompartment, Schema_StrictPart
])).max(MAX_COLUMN);

export const Schema_StrictNode = z.union([Schema_StrictCompartment, Schema_StrictPart]);

export const Schema_StrictRow = Schema_StrictCompartment.extend({
    type: z.literal("branch"),
    direction: z.literal("row"),
    classes: z.array(z.string()).max(0),
    vars: z.strictObject({}),
    children: z.array(Schema_Cell).min(1).max(MAX_COLUMN)
});


export const Schema_StrictMaster = Schema_StrictCompartment.extend({
    type: z.literal("master"),
    direction: z.literal("column"),
    size_w: z.number().min(70).max(70), // currently unmodifiable
    size_h: z.number().min(50).max(50),
    classes: z.array(z.string()).max(0),
    vars: z.strictObject({}),
    children: z.array(Schema_StrictRow).min(1).max(MAX_ROW)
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
});


export type StrictRow = z.infer<typeof Schema_StrictRow>;
export type StrictNode = z.infer<typeof Schema_StrictNode>;
export type StrictPart = z.infer<typeof Schema_StrictPart>;
export type StrictMaster = z.infer<typeof Schema_StrictMaster>;
export type StrictChildren = z.infer<typeof Schema_StrictChildren>;
export type StrictCompartment = z.infer<typeof Schema_StrictCompartment>;