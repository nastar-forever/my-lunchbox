import type React from "react";
import type { Compartment, Node } from "../typed/compartment";
import { find_edge, type Direction, type Edge } from "../typed/finder";

interface Props {
    root: Compartment;
    node: Node;

    on_grab?: (
        event: React.PointerEvent<HTMLButtonElement>,
        edge: Edge,
        forward: boolean
    ) => void;

    on_merge?: (
        edge: Edge,
        dir: Direction,
        forward: boolean
    ) => void;
};

export default function BranchCompartmentEditControls(props: Props) {
    const left_edge = find_edge(props.root, props.node.id, "row", false);
    const right_edge = find_edge(props.root, props.node.id, "row", true);
    const top_edge = find_edge(props.root, props.node.id, "column", false);
    const bottom_edge = find_edge(props.root, props.node.id, "column", true);

    return (
        <div className="branch controlswrap">
            <div className="branch control left">
                <button
                    className="grab"
                    disabled={!left_edge}
                    onPointerDown={(ev) => left_edge && props.on_grab?.(ev, left_edge, false)}
                >.</button>

                <button
                    className="merge"
                    disabled={!left_edge}
                    onClick={() => left_edge && props.on_merge?.(left_edge, "row", false)}
                >&lt;</button>
            </div>

            <div className="branch control right">
                <button
                    className="grab"
                    disabled={!right_edge}
                    onPointerDown={(ev) => right_edge && props.on_grab?.(ev, right_edge, true)}
                >.</button>

                <button
                    className="merge"
                    disabled={!right_edge}
                    onClick={() => right_edge && props.on_merge?.(right_edge, "row", true)}
                >&gt;</button>
            </div>

            <div className="branch control top">
                <button
                    className="grab"
                    disabled={!top_edge}
                    onPointerDown={(ev) => top_edge && props.on_grab?.(ev, top_edge, false)}
                >.</button>

                <button
                    className="merge"
                    disabled={!top_edge}
                    onClick={() => top_edge && props.on_merge?.(top_edge, "column", false)}
                >^</button>
            </div>

            <div className="branch control bottom">
                <button
                    className="grab"
                    disabled={!bottom_edge}
                    onPointerDown={(ev) => bottom_edge && props.on_grab?.(ev, bottom_edge, true)}
                >.</button>

                <button
                    className="merge"
                    disabled={!bottom_edge}
                    onClick={() => bottom_edge && props.on_merge?.(bottom_edge, "column", true)}
                >v</button>
            </div>
        </div>
    )
}