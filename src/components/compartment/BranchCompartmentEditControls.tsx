import type React from "react";
import type { Compartment, Node } from "../typed/compartment";
import type { CompartmentOverrides } from "../typed/properties";
import { find_actual_props, find_edge, find_group_edges, type Direction, type Edge } from "../typed/finder";
import type { PartContent, PartSpan } from "../typed/part";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { fit_to_screen, start_drag } from "../interface/helpers";
import EditMenuView from "../interface/EditMenuView";
import { PART_LOCALPROPS_DEFINITION, PART_PROPS_DEFINITION } from "../typed/interface";
import { PartEditControls } from "../part/PartEditControls";

import "./../css/compartment.css"

interface Props {
    root: Compartment;
    node: Node;
    spans: Record<string, PartSpan>;

    on_grab?: (
        event: React.PointerEvent<HTMLButtonElement>,
        edge: Edge,
        forward: boolean
    ) => void;

    on_merge?: (
        id: string,
        dir: Direction,
        forward: boolean
    ) => void;

    on_unmerge?: (
        id: string
    ) => void;

    on_override?: (override: CompartmentOverrides) => void;
    on_change?: (id: string, content: PartContent) => void;
    on_content_delete?: (id: string, content: PartContent) => void;
    on_copy?: (from_id: string) => void;
        
    allow_compartment_edit?: boolean;
};

export default function BranchCompartmentEditControls(props: Props) {
    const is_able = (dir: Direction, forward: boolean, edge: Edge|null) => {
        const span = props.spans[props.node.id];

        if (span) {
            return find_group_edges(props.root, span, dir, forward).length > 0;
        }
        return !!edge;
    }

    const _on_merge = (dir: Direction, forward: boolean) => {
        props.on_merge?.(props.node.id, dir, forward);
    };

    const sides = ["left", "right", "top", "bottom"] as const; 

    const dmap: [Direction, boolean, typeof sides[number]][] = [
        ["row", false, "left"],
        ["row", true, "right"],
        ["column", false, "top"],
        ["column", true, "bottom"]
    ]

    const edges = {
        left: find_edge(props.root, props.node.id, "row", false),
        right: find_edge(props.root, props.node.id, "row", true),
        top: find_edge(props.root, props.node.id, "column", false),
        bottom: find_edge(props.root, props.node.id, "column", true)
    }

    const ables = {
        left: is_able("row", false, edges["left"]),
        right: is_able("row", true, edges["right"]),
        top: is_able("column", false, edges["top"]),
        bottom: is_able("column", true, edges["bottom"])
    }


    const [pinned, set_pinned] = useState(false);
    const [is_picking, set_is_picking] = useState(false);
    const [menu_pos, set_menu_pos] = useState<[number, number]|null>(null);
    const [chooser_pos, set_chooser_pos] = useState<[number, number]|null>(null);
    const [content_pos, set_content_pos] = useState<[number, number]|null>(null);


    const actual = find_actual_props(props.root, props.node.id);
    const content = props.node.type === "part" && props.node.content.type !== "reference"
    ? props.node.content
    : null;
    

    useEffect(() => {
        if (!chooser_pos) return;

        function on_pointer_down(ev: PointerEvent) {
            if (!(ev.target as Element).closest(".part-creator")) set_chooser_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [chooser_pos])


    useEffect(() => {
        if (!menu_pos || pinned) return;

        function on_pointer_down(ev: PointerEvent) {
            const inside = (ev.target as Element).closest(".editmenu-view");
            if (!inside) set_menu_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos, pinned])


    useEffect(() => {
        if (!is_picking) return;
        let hovered: HTMLElement|null = null;

        const get_part_at = (ev: Event) => (
            (ev.target as Element).closest<HTMLElement>(".part[data-pick-id]")
        )

        const is_in_menu = (ev: Event) => (
            !!(ev.target as Element).closest(".editmenu-view")
        )

        const block = (ev: Event) => {
            ev.preventDefault();
            ev.stopPropagation();
        }

        const on_move = (ev: PointerEvent) => {
            hovered?.classList.remove("pick-hover");
            hovered = get_part_at(ev);
            hovered?.classList.add("pick-hover");
        }

        const on_down = (ev: PointerEvent) => {
            if (!is_in_menu(ev)) block(ev);
        }

        const on_click = (ev: MouseEvent) => {
            if (is_in_menu(ev)) return;
            block(ev);

            const pickid = get_part_at(ev)?.dataset.pickId;
            if (pickid) props.on_copy?.(pickid);
            set_is_picking(false);
        }

        const on_key = (ev: KeyboardEvent) => {
            if (ev.key === "Escape") set_is_picking(false);
        }

        window.addEventListener("pointermove", on_move, true);
        window.addEventListener("pointerdown", on_down, true);
        window.addEventListener("click", on_click, true);
        window.addEventListener("keydown", on_key, true);
        document.body.classList.add("picking");

        return () => {
            window.removeEventListener("pointermove", on_move, true);
            window.removeEventListener("pointerdown", on_down, true);
            window.removeEventListener("click", on_click, true);
            window.removeEventListener("keydown", on_key, true);

            document.body.classList.remove("picking");
            hovered?.classList.remove("pick-hover");
        };
    }, [is_picking])

    
    return (
        <>
        <div className="branch controlswrap">
            {dmap.map(([dir, forward, side], idx) => (
                <div key={idx} className={"branch control " + side}>
                    <button
                        className="grab"
                        disabled={!ables[side]}
                        onPointerDown={(ev) => edges[side] && props.on_grab?.(ev, edges[side], forward)}
                    ></button>

                    <button
                        className="merge"
                        disabled={!ables[side]}
                        onPointerDown={() => _on_merge(dir, forward)}
                    ></button>
                </div>
            ))}

            <div className="branch control center">
                {props.node.id in props.spans && (
                    <button
                        className="part-bttn unmerge-bttn"
                        onClick={() => props.on_unmerge?.(props.node.id)}
                    ></button>
                )}

                <button
                    className="part-bttn edit-bttn"
                    onClick={(ev) => set_chooser_pos([ev.clientX, ev.clientY])}
                ></button>

                {content && (
                    <PartEditControls
                        content={content}
                        menu_pos={content_pos}
                        
                        on_close={() => set_content_pos(null)}
                        on_change={(next) => props.on_change?.(props.node.id, next)}
                        on_delete={(prev) => props.on_content_delete?.(props.node.id, prev)}
                    />
                )}
            </div>
        </div>
        

        {chooser_pos && createPortal(
            <div
                className="part-creator"
                ref={fit_to_screen}
                style={{
                    "--x": chooser_pos[0] + "px",
                    "--y": chooser_pos[1] + "px"
                } as CSSProperties}
            >
                <div className="top-handle">
                    <div className="drag-handle" onPointerDown={start_drag} style={{
                        marginRight: "1rem"
                    }}>Edit</div>

                    <button className="closebttn" onClick={() => set_chooser_pos(null)}></button>
                </div>

                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                    padding: "1rem"
                }}>
                    <button
                        className="std-int-bttn"
                        disabled={!props.allow_compartment_edit}
                        onClick={() => {
                            set_menu_pos(chooser_pos);
                            set_chooser_pos(null);
                        }}
                    >Edit Compartment</button>

                    <button
                        className="std-int-bttn"
                        disabled={!content || content.type === "empty"}
                        onClick={() => {
                            set_content_pos(chooser_pos);
                            set_chooser_pos(null);
                        }}
                    >Edit Content</button>
                </div>
            </div>, document.body
        )}


        {menu_pos && createPortal(
            <div
                className="editmenu-view"
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px"
                } as CSSProperties}
                ref={fit_to_screen}
            >
                <div className="top-handle">
                    <div className="drag-handle" onPointerDown={start_drag} style={{marginRight: "1rem"}}>Compartment</div>
                    
                    <button
                        disabled={is_picking}
                        onClick={() => set_is_picking(true)}
                        className={"copybttn" + (is_picking ? " copying" : "")}
                    />
                    
                    <button
                        className={"pinbttn" + (pinned ? " pinning" : "")}
                        onClick={() => set_pinned(!pinned)}
                    />

                    <button onClick={() => {
                        set_menu_pos(null);
                        set_is_picking(false);
                        set_pinned(false);
                    }}
                        className="closebttn"
                    />
                </div>


                {props.allow_compartment_edit ? <EditMenuView
                    definitions={
                        actual.inherit_master
                        ? PART_LOCALPROPS_DEFINITION
                        : PART_PROPS_DEFINITION
                    }
                    values={actual}
                    on_change={(key, val) => props.on_override?.({
                        [key]: val
                    })}
                /> : null}
            </div>, document.body
        )}
        </>
    )
}