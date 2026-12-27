import { LOCAL_PROP_KEYS, type CompartmentProperties } from "./properties"; 
import { type PartContent } from "./part";
import { clamp } from "../../helpers";

export const ALIGNS = ["left", "center", "right"] as const;
export const TEXT_ALIGNS = [...ALIGNS, "justify"] as const;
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
    color: string;
    image: string;
};

export type EditMenuSettingTypes = keyof EditMenuValues;
export interface EditMenuSettingBoundResult<T> {
    new_value: T | null;
    message: string;
}

export type EditMenuSettingBound<T> = (original: T, param: EditMenuSettingParameter) => EditMenuSettingBoundResult<T>;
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

export type EditableContentType = Exclude<PartContent["type"], "reference">;
export type EditMenuSettingParameter =
| {type: "toggle"|"color";}
| {type: "dropdown"; options: string[]}
| ({
    max: number|null;
} & (
    | {type: "text"|"image"}
    | {
        type: "integer"|"decimal";
        min: number|null;
        step: number
    }
))

type ContentOf<K> = Extract<PartContent, {type: K}>;
type Keys<C> = Exclude<keyof C, "type">;

type SettingsDef<C> = {
    [P in Keys<C>]: {
        key: P;
        title: string;
        bound: EditMenuSettingBound<C[P]>;
    } & EditMenuSettingParameter
}[Keys<C>];

export type AnyDef = {
    key: string;
    title: string;
    type: EditMenuSettingTypes;
    options?: string[];
    bound: EditMenuSettingBound<any>;
} & EditMenuSettingParameter;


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


function bound_text(
    value: string,
    param: EditMenuSettingParameter
): Result<"image"|"text"> {
    if (typeof value !== "string") return reject("Not a string");
    if (param.type !== "image" && param.type !== "text") return reject("Wrong setting type");

    const nueu = value.slice(0, param.max ?? Infinity);
    return nueu === value ? accept(value) : adjust(nueu, "Clamped");
}


function bound_integer(value: number, param: EditMenuSettingParameter): Result<"integer"> {
    if (!Number.isFinite(value)) return reject("Not a number");
    if (param.type !== "integer") return reject("Wrong setting type");

    const neue = clamp(
        Math.round(value),
        param.min ?? -Infinity,
        param.max ?? Infinity
    );
    return neue === value ? accept(value) : adjust(neue, "Rounded or clamped");;
}

function bound_decimal(value: number, param: EditMenuSettingParameter): Result<"decimal"> {
    if (!Number.isFinite(value)) return reject("Not a number");
    if (param.type !== "decimal") return reject("Wrong setting type");

    const neue = clamp(
        value,
        param.min ?? -Infinity,
        param.max ?? Infinity
    );
    return neue === value ? accept(value) : adjust(neue, "Clamped");
}

export function dropdown_bound(option_count: number): EditMenuSettingBound<number> {
    return (index) => {
        const is_valid = Number.isInteger(index) && index >= 0 && index < option_count;
        return is_valid ? accept(index) : reject("Invalid option");
    };
}

const HEX8 = /^#[0-9a-f]{8}$/i;
const HEX6 = /^#[0-9a-f]{6}$/i;
const HEX3 = /^#[0-9a-f]{3}$/i;

function bound_color(color: string): Result<"color"> {
    const c = color.trim();

    if (HEX8.test(c)) return accept(c.toLowerCase());
    if (HEX6.test(c)) return adjust(c.toLowerCase() + "ff", "Alpha set to opaque");
    if (HEX3.test(c)) {
        const [r, g, b] = c.slice(1);
        return adjust(`#${r}${r}${g}${g}${b}${b}ff`.toLowerCase(), "Expanded to #rrggbbaa");
    }

    return reject("Invalid color");
}

export const DEFAULT_BOUNDS: { [K in EditMenuSettingTypes]: EditMenuSettingBound<Values[K]> } = {
    integer:  bound_integer,
    decimal:  bound_decimal,
    text:     accept,
    dropdown: dropdown_bound(Infinity), // pass options.length for a real upper limit
    toggle:   accept,
    color:    bound_color,
    image:    bound_text
};


export const COMPARTMENT_PROPS_DEFINITION: SettingsDef<CompartmentProperties>[] = [
    {
        key: "inherit_master",
        title: "Inherit master",
        type: "toggle",
        bound: DEFAULT_BOUNDS.toggle
    }, {
        key: "depth",
        title: "Depth",
        type: "decimal",

        bound: DEFAULT_BOUNDS.decimal,
        min: 0,
        max: 10,
        step: 0.25
    }, {
        key: "gap",
        title: "Wall Thickness",
        type: "decimal",

        bound: DEFAULT_BOUNDS.decimal,
        min: 0,
        max: 3,
        step: 0.25
    }, {
        key: "rounding",
        title: "Rounding",
        type: "decimal",

        bound: DEFAULT_BOUNDS.decimal,
        min: 0,
        max: 15,
        step: 0.5
    }, {
        key: "wall_color",
        title: "Wall Color",
        type: "color",
        bound: DEFAULT_BOUNDS.color
    }, {
        key: "compartment_color",
        title: "Color",
        type: "color",
        bound: DEFAULT_BOUNDS.color
    },

    {key: "sharp_tl", title: "Sharp top left", type: "toggle", bound: DEFAULT_BOUNDS.toggle},
    {key: "sharp_tr", title: "Sharp top right", type: "toggle", bound: DEFAULT_BOUNDS.toggle},
    {key: "sharp_br", title: "Sharp bottom right", type: "toggle", bound: DEFAULT_BOUNDS.toggle},
    {key: "sharp_bl", title: "Sharp bottom left", type: "toggle", bound: DEFAULT_BOUNDS.toggle},
]

export const COMPARTMENT_DEFAULT_PROPS: CompartmentProperties = {
    depth: 0.75,
    gap: 1,
    rounding: 2.5,
    wall_color: "#649ccdff",
    compartment_color: "#8ab7dfff",
    inherit_master: true,

    sharp_tl: false,
    sharp_tr: false,
    sharp_br: false,
    sharp_bl: false
}


export const PART_SETTINGS_DEFINITION: {[K in EditableContentType]: SettingsDef<ContentOf<K>>[]} = {
    empty: [],
    text: [
        {
            key: "text",
            title: "Text",
            type: "text",

            bound: DEFAULT_BOUNDS.text,
            max: 1000
        }, {
            key: "font_size",
            title: "Font size",
            type: "integer",

            bound: DEFAULT_BOUNDS.integer,
            min: 0,
            max: 100,
            step: 1
        }, {
            key: "padding",
            title: "Padding (rem)",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: 0,
            max: 5,
            step: 0.5
        }, {
            key: "text_color",
            title: "Text Color",
            type: "color",
            bound: DEFAULT_BOUNDS.color
        }, {
            key: "bold",
            title: "All Bold",
            type: "toggle",
            bound: DEFAULT_BOUNDS.toggle
        }, {
            key: "italic",
            title: "All Italic",
            type: "toggle",
            bound: DEFAULT_BOUNDS.toggle
        }, {
            key: "align",
            title: "Alignment",
            type: "dropdown",
            options: [...TEXT_ALIGNS],
            bound: dropdown_bound(TEXT_ALIGNS.length)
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
        }, {
            key: "offset_x",
            title: "Offset X",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: -100,
            max: 100,
            step: 1
        }, {
            key: "offset_y",
            title: "Offset Y",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: -100,
            max: 100,
            step: 1
        }
    ],
    image: [
        {
            key: "src",
            title: "Image",
            type: "image",

            bound: DEFAULT_BOUNDS.text,
            max: 1000
        }, {
            key: "scale",
            title: "Scale",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: 0,
            max: 1000,
            step: 0.1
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
            key: "offset_x",
            title: "Offset X",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: -100,
            max: 100,
            step: 1
        }, {
            key: "offset_y",
            title: "Offset Y",
            type: "decimal",

            bound: DEFAULT_BOUNDS.decimal,
            min: -100,
            max: 100,
            step: 1
        }
    ]
};


export const PART_DEFAULT_SETTINGS: {[K in EditableContentType]: ContentOf<K>} = {
    empty: {
        type: "empty"
    },
    text: {
        type: "text",
        text: "Enter text using the edit menu, markdown supported...",
        font_size: 16,
        bold: false,
        italic: false,
        align: 0,
        justify: 0,
        font: 0,
        padding: 2,
        
        offset_x: 0,
        offset_y: 0,

        text_color: "#000000ff"
    },
    image: {
        type: "image",
        src: "",
        scale: 1,
        justify: 1,
        align: 1,

        offset_x: 0,
        offset_y: 0
    }
}

const LOCAL_KEYS = new Set<string>(["inherit_master", ...LOCAL_PROP_KEYS])
export const MASTER_PROPS_DEFINITION = COMPARTMENT_PROPS_DEFINITION.filter((def) => !LOCAL_KEYS.has(def.key));
export const PART_PROPS_DEFINITION = COMPARTMENT_PROPS_DEFINITION.filter((def) => def.key !== "gap");
export const PART_LOCALPROPS_DEFINITION = COMPARTMENT_PROPS_DEFINITION.filter((def) => LOCAL_KEYS.has(def.key));