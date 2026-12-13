import React, { useState, type CSSProperties } from "react";
import { create_part, DEFAULT_SETTINGS, SETTING_DEFINITIONS, type EditMenuSetting, type EditMenuSettingBound, type EditMenuSettingTypes, type EditMenuValues, type Part, type PartContent } from "./components";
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

export function PartCreator(props: PartCreatorProps) {
    return createPortal(
        <form onSubmit={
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

export function IntegerInteractor({className}: InteractorProps) {
    return (
        <input className={className} type="number" />
    )
}
export function DecimalInteractor({className}: InteractorProps) {
    return (
        <input className={className} type="number" />
    )
}
export function TextInteractor({className}: InteractorProps) {
    return (
        <input className={className} type="text" />
    )
}
export function DropdownInteractor({state, className}: InteractorProps) {
    if (state.type !== "dropdown") return;

    return (
        <select value={state.options[state.value]} className={className}>
            <option value="" disabled>Choose one</option>
            
            {Object.entries(state.options).map(([val, exp]) => (
                <option value={val}>{exp}</option>
            ))}
        </select>
    )
}
export function ToggleInteractor({className}: InteractorProps) {
    return (
        <input type="checkbox" className={className} />
    )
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

export function EditMenuSettingView({row}: {row: EditMenuSetting}) {
    const [state, set_state] = useState(row);

    return (
        <div className="setting-view">
            <span className="title">{row.title}</span>
            {InteractorMap[row.type]({state, setter: set_state, className: "interactor"})}
        </div>
    )
}


interface EditMenuProps {
    content: PartContent;
    on_change: (content: PartContent) => void;
    className?: string;
};

export function EditMenuView({className, content, on_change}: EditMenuProps) {
    const values = content as Record<string, any>;
    
    const defs = SETTING_DEFINITIONS[content.type] as {
        key: string;
        title: string;
        type: EditMenuSettingTypes;
        bound: EditMenuSettingBound<any>;
        options?: string[];
    }[];

    return (
        <div className={"editmenu-rows " + className}>{
            defs.map((def) => {
                const value = values[def.key];

                const set = (raw: unknown) => {
                    const {new_value} = def.bound(raw);
                    if (new_value !== null) {
                        on_change({...content, [def.key]: new_value} as PartContent);
                    }
                }    
                
                let input: React.ReactNode = null;
                switch (def.type) {
                    case "toggle":
                        input = <input type="checkbox" checked={value} onChange={(e) => {set(e.target.checked)}} />;
                        break;

                    case "dropdown":
                        input = (
                            <select value={value} onChange={(e) => {set(Number(e.target.value))}}>{
                                def.options?.map((opt, index) => <option key={opt} value={index}>{opt}</option>)
                            }</select>
                        );
                        break;

                    case "integer":
                        // Handle just like decimal
                    case "decimal":
                        input = <input type="number" value={value} onChange={(e) => set(Number(e.target.value))} />;
                        break;
                    
                    case "text":
                        input = <input type="text" value={value} onChange={(e) => set(e.target.value)} />
                        break;
                    
                    case "color":
                        break; // WIP; prolly next week
                }

                return <label className="setting-view" key={def.key}>{def.title}{input}</label>;
            })
        }</div>
    )
}