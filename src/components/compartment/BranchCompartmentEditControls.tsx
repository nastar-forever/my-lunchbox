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
        edges: Edge,
        dir: Direction,
        span: PartSpan,
        forward: boolean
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

    const _on_merge = (edge: Edge|null, dir: Direction, forward: boolean) => {
        if (!props.on_merge) return;
        const span = props.spans[props.node.id];
        edge && span && props.on_merge(edge, dir, span, forward);
    }

    const left_edge = find_edge(props.root, props.node.id, "row", false);
    const right_edge = find_edge(props.root, props.node.id, "row", true);
    const top_edge = find_edge(props.root, props.node.id, "column", false);
    const bottom_edge = find_edge(props.root, props.node.id, "column", true);

    const left_able = is_able("row", false, left_edge);
    const right_able = is_able("row", true, right_edge);
    const top_able = is_able("column", false, top_edge);
    const bottom_able = is_able("column", true, bottom_edge);

    return (
        <div className="branch controlswrap">
            <div className="branch control left">
                <button
                    className="grab"
                    disabled={!left_able}
                    onPointerDown={(ev) => left_edge && props.on_grab?.(ev, left_edge, false)}
                >.</button>

                <button
                    className="merge"
                    disabled={!left_able}
                    onClick={() => _on_merge(left_edge, "row", false)}
                >&lt;</button>
            </div>

            <div className="branch control right">
                <button
                    className="grab"
                    disabled={!right_able}
                    onPointerDown={(ev) => right_edge && props.on_grab?.(ev, right_edge, true)}
                >.</button>

                <button
                    className="merge"
                    disabled={!right_able}
                    onClick={() => _on_merge(right_edge, "row", true)}
                >&gt;</button>
            </div>

            <div className="branch control top">
                <button
                    className="grab"
                    disabled={!top_able}
                    onPointerDown={(ev) => top_edge && props.on_grab?.(ev, top_edge, false)}
                >.</button>

                <button
                    className="merge"
                    disabled={!top_able}
                    onClick={() => _on_merge(top_edge, "column", false)}
                >^</button>
            </div>

            <div className="branch control bottom">
                <button
                    className="grab"
                    disabled={!bottom_able}
                    onPointerDown={(ev) => bottom_edge && props.on_grab?.(ev, bottom_edge, true)}
                >.</button>

                <button
                    className="merge"
                    disabled={!bottom_able}
                    onClick={() => _on_merge(bottom_edge, "column", true)}
                >v</button>
            </div>
        </div>
    )
}