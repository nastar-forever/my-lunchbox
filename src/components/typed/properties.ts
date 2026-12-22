
import { z } from "zod";

export const LOCAL_PROP_KEYS = ["sharp_tl", "sharp_tr", "sharp_br", "sharp_bl"] as const;
export const Schema_CompartmentProperties = z.object({
    inherit_master: z.boolean(),
    depth: z.number().min(0).max(10), // in rem
    gap: z.number().min(0).max(3),
    rounding: z.number().min(0).max(15),
    wall_color: z.string().regex(/^#[0-9a-fA-F]{8}$/), // 1st color
    compartment_color: z.string().regex(/^#[0-9a-fA-F]{8}$/), // 2nd color
    
    sharp_tl: z.boolean(),
    sharp_tr: z.boolean(),
    sharp_br: z.boolean(),
    sharp_bl: z.boolean()
})

export const Schema_CompartmentOverrides = Schema_CompartmentProperties.partial();

export type CompartmentProperties = z.infer<typeof Schema_CompartmentProperties>;
export type CompartmentOverrides = z.infer<typeof Schema_CompartmentOverrides>;