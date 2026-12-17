import type { CSSProperties } from "react";
import type { Compartment, Node } from "../typed/compartment";
import type { Direction } from "../typed/finder";

interface Props {
    root: Compartment;
    on_create?: (idx: number, dir: Direction, forward: boolean) => void;
    on_delete?: (idx: number, dir: Direction) => void;
}

export default function MasterCompartmentEditControls(props: Props) {
    const rows = props.root.children;
    const columns = rows[0].type === "part" ? [] : rows[0].children;

    function span_of_formula(nodes: Node[], idx: number, sel: "size_w"|"size_h"): CSSProperties {
        const taken_portions = nodes // 0.01-1 instead of 1-100
            .slice(0, idx)
            .reduce((acc, node) => acc + node[sel], 0) / 100;

        const free_formula = `(100% - 2rem - (${nodes.length - 1} * var(--lunchbox-gap)))`;
        return {
            "--start": `calc(1rem + (${free_formula} * ${taken_portions}) + (${idx} * var(--lunchbox-gap)))`,
            "--size": `calc(${free_formula} * ${nodes[idx][sel] / 100})`
        } as CSSProperties;
    }

    return (<div className="controlswrap">
        {rows.map((row, idx) => (
            <div
                key={row.id}
                className="master column control"
                style={
                    span_of_formula(rows, idx, "size_h")
                }
            >
                <button className="add top" onClick={() => props.on_create?.(idx, "row", false)}>+</button>
                <button className="delete"onClick={() => props.on_delete?.(idx, "row")} disabled={rows.length <= 1}>-</button>
                <button className="add bottom" onClick={() => props.on_create?.(idx, "row", true)}>+</button>
            </div>
        ))}

        {columns.map((col, idx) => (
            <div
                key={col.id}
                className="master row control"
                style={
                    span_of_formula(columns, idx, "size_w")
                }
            >
                <button className="add left" onClick={() => props.on_create?.(idx, "column", false)}>+</button>
                <button className="delete" onClick={() => props.on_delete?.(idx, "column")} disabled={columns.length <= 1}>-</button>
                <button className="add right" onClick={() => props.on_create?.(idx, "column", true)}>+</button>
            </div>
        ))}
    </div>)
}