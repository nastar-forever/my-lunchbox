import { type PartContent } from "./part";

export const ALIGNS = ["left", "center", "right"] as const;
export const JUSTIFY = ["top", "middle", "bottom"] as const;
export const FONTS = [
    "Nunito", "Fredoka", "Comic Neue", "Rubik", "Quicksand", "Baloo 2", "Grandstander", "Sour Gummy",
    "Kodchasan", "Sniglet", "Comfortaa"
]

export type EditablePartCatalog =
"text"|"image";

export interface EditMenuValues {
    integer: number;
    decimal: number;
    text: string;
    dropdown: number;
    toggle: boolean;
    color: [number, number, number];
};

export type EditMenuSettingTypes = keyof EditMenuValues;
export interface EditMenuSettingBoundResult<T> {
    new_value: T | null;
    message: string;
}

export type EditMenuSettingBound<T> = (original: T) => EditMenuSettingBoundResult<T>;
export type EditMenuSetting = {
    [K in EditMenuSettingTypes]: {
        type: K;
        title: string;
        value: EditMenuValues[K];
        bound: EditMenuSettingBound<EditMenuValues[K]>;
    } & (K extends "dropdown" ? {options: string[]} : unknown)
}[EditMenuSettingTypes];


export type EditMenuFilter = {
    settings: EditMenuSetting[];
    change: (node: React.ReactNode, settings: EditMenuSetting[]) => React.ReactNode;
}

export interface EditMenu {
    part_type: EditablePartCatalog;
    part_settings: EditMenuSetting[];
    filter_settings: EditMenuFilter[];
};


type ContentOf<K> = Extract<PartContent, {type: K}>;
type Keys<C> = Exclude<keyof C, "type">;

type SettingsDef<C> = {
    [P in Keys<C>]: {
        key: P;
        title: string;
        type: EditMenuSettingTypes;
        bound: EditMenuSettingBound<C[P]>;
    } & (
        | {type: Exclude<EditMenuSettingTypes, "dropbox">}
        | {
            type: "dropdown";
            options: string[]
        }
    )
}[Keys<C>];

export type AnyDef = {
    key: string;
    title: string;
    type: EditMenuSettingTypes;
    options?: string[];
    bound: EditMenuSettingBound<any>;
};


//// DEFAULT BOUNDS
type Values = EditMenuValues;
type Result<K extends EditMenuSettingTypes> = EditMenuSettingBoundResult<Values[K]>

function accept<T>(value: T): EditMenuSettingBoundResult<T> {
    return { new_value: value, message: "" };
}

function adjust<T>(value: T, message: string): EditMenuSettingBoundResult<T> {
    return { new_value: value, message };
}

function reject(message: string): EditMenuSettingBoundResult<never> {
    return { new_value: null, message };
}


function bound_integer(value: number): Result<"integer"> {
    if (!Number.isFinite(value)) return reject("Not a number");
    if (!Number.isInteger(value)) return adjust(Math.round(value), "Rounded to an integer");
    return accept(value);
}

function bound_decimal(value: number): Result<"decimal"> {
    if (!Number.isFinite(value)) return reject("Not a number");
    return accept(value);
}

export function dropdown_bound(option_count: number): EditMenuSettingBound<number> {
    return (index) => {
        const is_valid = Number.isInteger(index) && index >= 0 && index < option_count;
        return is_valid ? accept(index) : reject("Invalid option");
    };
}

function clamp_channel(channel: number): number {
    const rounded = Math.round(channel);
    return Math.min(255, Math.max(0, rounded));
}

function bound_color(color: Values["color"]): Result<"color"> {
    if (!color.every(Number.isFinite)) return reject("Invalid color");

    const [r, g, b] = color;
    const clamped: Values["color"] = [clamp_channel(r), clamp_channel(g), clamp_channel(b)];
    const changed = clamped.some((channel, i) => channel !== color[i]);

    return changed ? adjust(clamped, "Clamped to 0-255") : accept(color);
}

export const DEFAULT_BOUNDS: { [K in EditMenuSettingTypes]: EditMenuSettingBound<Values[K]> } = {
    integer: bound_integer,
    decimal: bound_decimal,
    text:    accept,
    dropdown: dropdown_bound(Infinity), // pass options.length for a real upper limit
    toggle:  accept,
    color:   bound_color,
};


export const SETTING_DEFINITIONS: {[K in PartContent["type"]]: SettingsDef<ContentOf<K>>[]} = {
    empty: [],
    text: [
        {
            key: "text",
            title: "Text",
            type: "text",
            bound: DEFAULT_BOUNDS.text
        }, {
            key: "font_size",
            title: "Font size",
            type: "integer",
            bound: DEFAULT_BOUNDS.integer
        }, {
            key: "padding",
            title: "Padding (rem)",
            type: "integer",
            bound: DEFAULT_BOUNDS.integer
        }, {
            key: "bold",
            title: "Bold",
            type: "toggle",
            bound: DEFAULT_BOUNDS.toggle
        }, {
            key: "italic",
            title: "Italic",
            type: "toggle",
            bound: DEFAULT_BOUNDS.toggle
        }, {
            key: "align",
            title: "Alignment",
            type: "dropdown",
            options: [...ALIGNS],
            bound: dropdown_bound(ALIGNS.length)
        }, {
            key: "justify",
            title: "",
            type: "dropdown",
            options: [...JUSTIFY],
            bound: dropdown_bound(JUSTIFY.length)
        }, {
            key: "font",
            title: "Font Family",
            type: "dropdown",
            options: [...FONTS],
            bound: dropdown_bound(FONTS.length)
        }
    ],
    image: [
        {
            key: "src",
            title: "Image URL",
            type: "text",
            bound: DEFAULT_BOUNDS.text
        }, {
            key: "scale",
            title: "Scale",
            type: "decimal",
            bound: DEFAULT_BOUNDS.decimal
        }, {
            key: "align",
            title: "Alignment",
            type: "dropdown",
            options: [...ALIGNS],
            bound: dropdown_bound(ALIGNS.length)
        }, {
            key: "justify",
            title: "",
            type: "dropdown",
            options: [...JUSTIFY],
            bound: dropdown_bound(JUSTIFY.length)
        }
    ]
};


export const DEFAULT_SETTINGS: {[K in PartContent["type"]]: ContentOf<K>} = {
    empty: {
        type: "empty"
    },
    text: {
        type: "text",
        text: "Text here",
        font_size: 16,
        bold: false,
        italic: false,
        align: 0,
        justify: 0,
        font: 0,
        padding: 2
    },
    image: {
        type: "image",
        src: "",
        scale: 1,
        justify: 1,
        align: 1
    }
}