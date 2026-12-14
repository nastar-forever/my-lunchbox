import { type Compartment, type Node } from "../typed/compartment";
import { find_edge, type Direction, type Edge } from "../typed/finder";

import "../../index.css";
import "../css/compartment.css";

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


export default function CompartmentEditControls(props: Props) {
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