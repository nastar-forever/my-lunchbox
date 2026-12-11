import "../index.css";
import "./css/EditableCompartment.css";

import {create_part, type Direction, type Part} from "./components";
// import {PartView} from "./Compartments";

export const EDIT_WRAP_CLASS = "editwrap"

export function create_editable_part(): Part {
    return create_part(
        100, 100,
        "", ["editable"]
    )
}

export function SplitGrabControls({on_split}: {on_split?: (dir: Direction, append: boolean) => void}) {
    return (
        <div className="controlswrap">
            <div className="left control">
                <button className="grab">.</button>
                <button className="split" onClick={() => {on_split?.("row", false)}}>+</button>
            </div>
            <div className="right control">
                <button className="grab">.</button>
                <button className="split" onClick={() => {on_split?.("row", true)}}>+</button>
            </div>
            <div className="top control">
                <button className="grab">.</button>
                <button className="split" onClick={() => {on_split?.("column", false)}}>+</button>
            </div>
            <div className="bottom control">
                <button className="grab">.</button>
                <button className="split" onClick={() => {on_split?.("column", true)}}>+</button>
            </div>
        </div>
    );
}