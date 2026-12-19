import type React from "react";
import type { Compartment, Node } from "../typed/compartment";
import { find_edge, find_group_edges, type Direction, type Edge } from "../typed/finder";
import type { PartSpan } from "../typed/part";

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

    const dirmark = "<>^v";

    return (
        <div className="branch controlswrap">
            {dmap.map(([dir, forward, side], idx) => (
                <div key={idx} className={"branch control " + side}>
                    <button
                        className="grab"
                        disabled={!ables[side]}
                        onPointerDown={(ev) => edges[side] && props.on_grab?.(ev, edges[side], forward)}
                    >.</button>

                    <button
                        className="merge"
                        disabled={!ables[side]}
                        onPointerDown={() => _on_merge(dir, forward)}
                    >{dirmark[idx]}</button>
                </div>
            ))}

            <div className="branch control center">
                <button
                    className="unmerge"
                    disabled={!(props.node.id in props.spans)}
                    onClick={() => props.on_unmerge?.(props.node.id)}
                >Unmerge</button>
            </div>
        </div>
    )
}