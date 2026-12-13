import React, { useEffect, useState, type CSSProperties } from "react";
import { create_part, DEFAULT_SETTINGS, SETTING_DEFINITIONS, type AnyDef, type EditMenuSetting, type EditMenuValues, type Part, type PartContent } from "./components";
import "./css/EditableCompartment.css";
import "./css/EditablePart.css";
import { createPortal } from "react-dom";

export const EDIT_WRAP_CLASS = "editwrap"

interface PartCreatorProps {
    on_create: (type: "text" | "image") => void;
    className?: string;
    style?: CSSProperties;
    on_close?: () => void;
};

function fit_to_screen(el: HTMLElement | null) {
    if (!el) return;

    const y = parseFloat(el.style.getPropertyValue("--y"));
    const height = el.offsetHeight;
    const fits_below = y + height <= window.innerHeight;

    el.style.translate = fits_below ? "none" : `0 -${Math.min(height, y)}px`;
}

export function PartCreator(props: PartCreatorProps) {
    return createPortal(
        <form ref={fit_to_screen} onSubmit={
            (event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                props.on_create(data.get("part_type") as "text" | "image");
            }
        } style={props.style} className={"part-creator " + props.className}>
            <button type="button" onClick={props.on_close}>Close</button>

            <div className="setting-view">
                <label htmlFor="part-type">Part type:</label>

                <select id="part-type" name="part_type" required>
                    <option value="text">Text</option>
                    <option value="image">Image</option>
                </select>

            </div>

            <button type="submit">Create</button>
        </form>, document.body)
}


interface PartEditControlsProps {
    content: PartContent;
    on_change: (content: PartContent) => void;
    className?: string;
};

export function PartEditControls(props: PartEditControlsProps) {
    const [menu_pos, set_menu_pos] = useState<[number, number] | null>(null);
    const is_empty = props.content.type === "empty";

    useEffect(() => {
        if (!menu_pos) return;

        function on_pointer_down(e: PointerEvent) {
            const inside = (e.target as Element).closest(".editmenu-view, .part-creator");
            if (!inside) set_menu_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos]);

    return (
        <div className={"editpart " + props.className}>
            <button onClick={(e) => set_menu_pos([e.clientX, e.clientY])}>
                {props.content.type === "empty" ? "+ Add" : "Edit"}
            </button>

            {menu_pos && is_empty && (
                <PartCreator
                    style={{
                        "--x": menu_pos[0] + "px",
                        "--y": menu_pos[1] + "px"
                    } as CSSProperties}

                    on_close={() => set_menu_pos(null)}
                    on_create={(type) => {
                        props.on_change(DEFAULT_SETTINGS[type]);
                        set_menu_pos(null);
                    }}
                />
            )}

            {menu_pos && !is_empty && createPortal(
                <div
                    className="editmenu-view"
                    style={{
                        "--x": menu_pos[0] + "px",
                        "--y": menu_pos[1] + "px"
                    } as CSSProperties}
                    ref={fit_to_screen}
                >
                    <button onClick={() => set_menu_pos(null)}>Close</button>
                    <EditMenuView content={props.content} on_change={props.on_change} />
                </div>, document.body
            )}
        </div>
    )
}

export function create_editable_part(content?: PartContent): Part {
    return create_part(
        100, 100, content ?? DEFAULT_SETTINGS.empty, ["editable"]
    )
}


interface InteractorProps {
    state: EditMenuSetting,
    setter: React.Dispatch<React.SetStateAction<EditMenuSetting>>,
    className?: string
};

type Interactor = (props: InteractorProps) => React.ReactNode;


export function IntegerInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "integer" && state.type !== "decimal") return null;
    return <input className={className} type="number" value={state.value}
        onChange={(e) => setter({ ...state, value: Number(e.target.value) })} />;
}

export const DecimalInteractor = IntegerInteractor;


export function TextInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "text") return null;
    return <input className={className} type="text" value={state.value}
        onChange={(e) => setter({ ...state, value: e.target.value })} />;
}


export function ToggleInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "toggle") return null;
    return <input className={className} type="checkbox" checked={state.value}
        onChange={(e) => setter({ ...state, value: e.target.checked })} />;
}


export function DropdownInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "dropdown") return null;
    return (
        <select className={className} value={state.value}
            onChange={(e) => setter({ ...state, value: Number(e.target.value) })}>
            {state.options.map((opt, i) => <option key={opt} value={i}>{opt}</option>)}
        </select>
    );
}

export function NullInteractor() {return (<div></div>)} // WIP thingies

const InteractorMap: Record<keyof EditMenuValues, Interactor> = {
    integer: IntegerInteractor,
    decimal: DecimalInteractor,
    text: TextInteractor,
    dropdown: DropdownInteractor,
    toggle: ToggleInteractor,
    color: NullInteractor
}

interface EditMenuSettingViewProps {
    row: EditMenuSetting;
    on_value: (value: unknown) => void;
};

export function EditMenuSettingView({row, on_value}: EditMenuSettingViewProps) {
    const setter: InteractorProps["setter"] = (action) => {
        const next = typeof action === "function" ? action(row) : action;
        on_value(next.value);
    }

    return (
        <label className="setting-view">
            <span className="title">{row.title}</span>
            {InteractorMap[row.type]({
                state: row,
                className: "interactor",
                setter
            })}
        </label>
    );
}


interface EditMenuProps {
    content: PartContent;
    on_change: (content: PartContent) => void;
    className?: string;
};

export function EditMenuView({className, content, on_change}: EditMenuProps) {
    const values = content as Record<string, any>;
    const defs = SETTING_DEFINITIONS[content.type] as AnyDef[];

    return (
        <div className={"editmenu-rows " + className}>{
            defs.map((def) => (
                <EditMenuSettingView
                    key={def.key}
                    row={{
                        ...def,
                        value: values[def.key]
                    } as EditMenuSetting}

                    on_value={(raw) => {
                        const {new_value} = def.bound(raw);

                        if (new_value !== null) {
                            on_change({
                                ...content,
                                [def.key]: new_value
                            } as PartContent)
                        }
                    }}
                />
            ))
        }</div>
    )
}