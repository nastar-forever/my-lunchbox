import "../index.css";
import "./css/EditableCompartment.css";

import {create_part, find_edge, size_of, type Compartment, type Direction, type Edge, type Node, type Part} from "./components";
// import {PartView} from "./Compartments";

export const EDIT_WRAP_CLASS = "editwrap"

export function create_editable_part(): Part {
    return create_part(
        100, 100,
        "", ["editable"]
    )
}

interface ResizeProfile {
    start: number;
    px_per_portion: number;
    a_size: number;
    b_size: number;
    total: number;
    min: number;
}

function handle_grab_click(
    event: MouseEvent,
    edge: Edge,
    forward: boolean,
    dir: Direction,
    min_px: number = 20
) {
    
}


interface Props {
    root: Compartment,
    node: Node,
    on_split?: (dir: Direction, append: boolean) => void;
    on_delete?: () => void;
}

export function EditControls({root, node, on_split, on_delete}: Props) {
    return (
        <div className="controlswrap">
            <button className="delete control" onClick={on_delete}>Delete</button>

            <div className="left side control">
                <button className="grab" disabled={!find_edge(root, node.id, "row", false)}>.</button>
                <button className="split" onClick={() => {on_split?.("row", false)}}>+</button>
            </div>
            <div className="right side control">
                <button className="grab" disabled={!find_edge(root, node.id, "row", true)}>.</button>
                <button className="split" onClick={() => {on_split?.("row", true)}}>+</button>
            </div>
            <div className="top side control">
                <button className="grab" disabled={!find_edge(root, node.id, "column", false)}>.</button>
                <button className="split" onClick={() => {on_split?.("column", false)}}>+</button>
            </div>
            <div className="bottom side control">
                <button className="grab" disabled={!find_edge(root, node.id, "column", true)}>.</button>
                <button className="split" onClick={() => {on_split?.("column", true)}}>+</button>
            </div>
        </div>
    );
}