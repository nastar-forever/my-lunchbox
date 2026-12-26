import { z } from "zod";

import { PART_DEFAULT_SETTINGS } from "./interface";
import { Schema_CompartmentOverrides, type CompartmentOverrides } from "./properties";

export const ALIGNS = ["left", "center", "right"] as const;
export const JUSTIFY = ["top", "middle", "bottom"] as const;
export const FONTS = [
    "Nunito", "Fredoka", "Comic Neue", "Rubik", "Quicksand", "Baloo 2", "Grandstander", "Sour Gummy",
    "Kodchasan", "Sniglet", "Comfortaa"
]

export const Schema_PartContent = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("reference"),
        anchor_id: z.string()
    }),

    z.object({
        type: z.literal("empty")
    }),

    z.object({
        type: z.literal("text"),
        text: z.string().min(0).max(1000),
        font_size: z.number().int().min(0).max(100),
        bold: z.boolean(),
        text_color: z.string().regex(/^#[0-9a-fA-F]{8}$/),
        italic: z.boolean(),
        align: z.number().int().min(0).max(3), // INDEX TO ALIGNS
        justify: z.number().int().min(0).max(2),
        padding: z.number().min(0).max(5),
        font: z.number().int().min(0).max(100),
        offset_x: z.number().min(-100).max(100).default(0), // percent
        offset_y: z.number().min(-100).max(100).default(0)
    }),

    z.object({
        type: z.literal("image"),
        src: z.string().min(0).max(1000),
        scale: z.number().min(0),
        align: z.number().int().min(0).max(2),
        justify: z.number().int().min(0).max(2),
        offset_x: z.number().min(-100).max(100).default(0),
        offset_y: z.number().min(-100).max(100).default(0)
    })
])

export const Schema_PartSpan = z.object({
    y_rows: z.number().int(),
    x_cols: z.number().int(),
    y_addr: z.number().int(),
    x_addr: z.number().int()
});

export const Schema_Part = z.object({
    id: z.string(),
    type: z.literal("part"),
    size_w: z.number(),
    size_h: z.number(),
    classes: z.array(z.string()),
    content: Schema_PartContent,
    vars: z.record(z.string(), z.string()), // CSS variables
    span: Schema_PartSpan.optional(), // Mark a part as anchor

    properties: Schema_CompartmentOverrides
});

export type PartContent = z.infer<typeof Schema_PartContent>;
export type PartSpan = z.infer<typeof Schema_PartSpan>;
export type Part = z.infer<typeof Schema_Part>;


export function create_part(
    size_w: number,
    size_h: number,
    content: PartContent = {type: "empty"},
    classes: string[] = [],
    vars: Record<string, string> = {},
    id?: string,
    properties: CompartmentOverrides = {}
): Part {
    id = id ?? crypto.randomUUID();
    return {content, classes, vars, id, size_h, size_w, type: "part", properties};
}

export function create_editable_part(content?: PartContent): Part {
    return create_part(
        100, 100, content ?? PART_DEFAULT_SETTINGS.empty, ["editable"]
    )
}