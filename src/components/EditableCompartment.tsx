import "../index.css";
import "./css/EditableCompartment.css";

import {create_part, find_edge, size_of, type Compartment, type Direction, type Edge, type Node, type Part} from "./components";
import { clamp } from "./helpers";
// import {PartView} from "./Compartments";

export const EDIT_WRAP_CLASS = "editwrap"

export function create_editable_part(): Part {
    return create_part(
        100, 100,
        "", ["editable"]
    )
}

export interface ResizeProfile {
    a_id: string,
    a_por: number,
    start: number,
    px_per_portion: number,
    b_id: string,
    total_por: number,
    min_por: number
}

export function create_resize_profile(
    axis: number, // clientX or clientY
    edge: Edge,
    forward: boolean,
    min_px: number = 20
): ResizeProfile | null {
    const [a, b] = forward ? [edge.node, edge.neighbour] : [edge.neighbour, edge.node];

    const s1 = edge.parent.direction === "row" ? "size_w" : "size_h";
    const s2 = edge.parent.direction === "row" ? "width": "height";

    // console.log(a);
    // console.log(size_of(a.id));
    // console.log(document.querySelector(`[data-id="${a.id}]`))

    const total_por = a[s1] + b[s1];
    const px_per_portion = (size_of(a.id)![s2] + size_of(b.id)![s2]) / total_por;
    const min_por = min_px / px_per_portion;

    if (total_por < 2 * min_por) return null;

    return {
        a_id: a.id,
        b_id: b.id,
        start: axis,
        a_por: a[s1],
        total_por,
        px_per_portion,
        min_por
    };
}

export function calc_new_a_portion(
    axis: number,
    profile: ResizeProfile
): number {
    const delta_por = (axis - profile.start) / profile.px_per_portion;
    return clamp(profile.a_por + delta_por, profile.min_por, profile.total_por - profile.min_por);
}


interface Props {
    root: Compartment,
    node: Node,
    on_split?: (dir: Direction, append: boolean) => void;
    on_delete?: () => void;
    on_grab?: (
        event: React.PointerEvent<HTMLButtonElement>,
        edge: Edge,
        at_after: boolean
    ) => void;
}

export function EditControls(props: Props) {
    const left_edge = find_edge(props.root, props.node.id, "row", false);
    const right_edge = find_edge(props.root, props.node.id, "row", true);
    const top_edge = find_edge(props.root, props.node.id, "column", false);
    const bottom_edge = find_edge(props.root, props.node.id, "column", true);

    return (
        <div className="controlswrap">
            <button className="delete control" onClick={props.on_delete}>Delete</button>

            <div className="left side control">
                <button className="grab"
                    disabled={!left_edge}
                    onPointerDown={(ev) => {left_edge && props.on_grab?.(ev, left_edge, false)}}
                >.</button>
                <button className="split" onClick={() => {props.on_split?.("row", false)}}>+</button>
            </div>

            <div className="right side control">
                <button className="grab" 
                    disabled={!right_edge}
                    onPointerDown={(ev) => {right_edge && props.on_grab?.(ev, right_edge, true)}}
                >.</button>
                <button className="split" onClick={() => {props.on_split?.("row", true)}}>+</button>
            </div>

            <div className="top side control">
                <button className="grab"
                    disabled={!top_edge}
                    onPointerDown={(ev) => {top_edge && props.on_grab?.(ev, top_edge, false)}}
                >.</button>
                <button className="split" onClick={() => {props.on_split?.("column", false)}}>+</button>
            </div>

            <div className="bottom side control">
                <button className="grab"
                    disabled={!bottom_edge}
                    onPointerDown={(ev) => {bottom_edge && props.on_grab?.(ev, bottom_edge, true)}}
                >.</button>
                <button className="split" onClick={() => {props.on_split?.("column", true)}}>+</button>
            </div>
        </div>
    );
}