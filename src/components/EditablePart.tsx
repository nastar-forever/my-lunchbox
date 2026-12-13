import React, { useState, type CSSProperties } from "react";
import { create_part, type EditMenu, type EditMenuSetting, type EditMenuValues, type Part } from "./components";
import "./css/EditableCompartment.css";
import "./css/EditablePart.css";

export const EDIT_WRAP_CLASS = "editwrap"

interface PartCreatorProps {
    className?: string;
    style?: CSSProperties;
};
export function PartCreator(props: PartCreatorProps) {
    return (
        <form onSubmit={
            (event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                console.log(Object.fromEntries(data));
            }
        } style={props.style} className={"part-creator " + props.className}>
            <div className="setting-view">
                <label htmlFor="part-type">Part type:</label>

                <select id="part-type" name="part_type" required>
                    <option value="text">Text</option>
                    <option value="image">Image</option>
                </select>

            </div>

            <button type="submit">Create</button>
        </form>
    )
}


interface PartEditControlsProps {
    on_create?: (event: React.PointerEvent<HTMLButtonElement>) => void;
    on_delete?: (event: React.PointerEvent<HTMLButtonElement>) => void;
}
export function PartEditControls(props: PartEditControlsProps = {}) {
    return (
        <div className="editpart">
            <button className="control" onPointerDown={(e) => {props.on_create?.(e)}}>+</button>
            <button className="control" disabled={true} onPointerDown={(e) => {props.on_delete?.(e)}}>Delete</button>
        </div>
    );
}

export function create_editable_part(props?: PartEditControlsProps): Part {
    return create_part(
        100, 100,
        PartEditControls(props), ["editable"]
    )
}


interface InteractorProps {
    state: EditMenuSetting,
    setter: React.Dispatch<React.SetStateAction<EditMenuSetting>>,
    className: string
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
    menu: EditMenu;
    className?: string;
};

export function EditMenuView({menu, className}: EditMenuProps) {
    return (
        <div className={"editmenu-view " + className}>
            <span>{menu.part_type}</span>

            <div className="editmenu-setting-view">
                {menu.part_settings.map((ps) => (
                    <EditMenuSettingView row={ps} />
                ))}
            </div>
        </div>
    );
}