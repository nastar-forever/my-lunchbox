import { type CompartmentOverrides } from "../typed/properties";
import { type Compartment, type Node } from "../typed/compartment";
import { find_actual_props, find_edge, type Direction, type Edge } from "../typed/finder";

import "../../index.css";
import "../css/compartment.css";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { fit_to_screen } from "../interface/helpers";
import { COMPARTMENT_PROPS_DEFINITION } from "../typed/interface";
import EditMenuView from "../interface/EditMenuView";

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

    on_override?: (override: CompartmentOverrides) => void;
    allow_compartment_edit?: boolean;
}


export default function CompartmentEditControls(props: Props) {
    const left_edge = find_edge(props.root, props.node.id, "row", false);
    const right_edge = find_edge(props.root, props.node.id, "row", true);
    const top_edge = find_edge(props.root, props.node.id, "column", false);
    const bottom_edge = find_edge(props.root, props.node.id, "column", true);

    const [menu_pos, set_menu_pos] = useState<[number, number] | null>(null);
    useEffect(() => {
        if (!menu_pos) return;

        function on_pointer_down(e: PointerEvent) {
            const inside = (e.target as Element).closest(".editmenu-view");
            if (!inside) set_menu_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos])

    return (
        <>
        <div className="controlswrap">
            {props.allow_compartment_edit ? <button
                className={"edit control" + (props.allow_compartment_edit ? "" : "")}
                onClick={(e) => set_menu_pos(props.allow_compartment_edit ? [e.clientX, e.clientY] : null)}>
                Edit Compartment
            </button> : null}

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


        {menu_pos && createPortal(
            <div
                className="editmenu-view"
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px"
                } as CSSProperties}
                ref={fit_to_screen}
            >
                {props.allow_compartment_edit ? <EditMenuView
                    definitions={COMPARTMENT_PROPS_DEFINITION}
                    values={find_actual_props(props.root, props.node.id)}
                    on_change={(key, val) => props.on_override?.({
                        [key]: val
                    })}
                /> : null}
            </div>, document.body
        )}
        </>
    );
}