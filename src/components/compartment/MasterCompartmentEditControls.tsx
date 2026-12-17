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

    function center_of(nodes: Node[], idx: number, sel: "size_w"|"size_h") {
        const taken_portions = nodes
            .slice(0, idx)
            .reduce((acc, node) => acc + node[sel], 0)
        return taken_portions + nodes[idx][sel];
    }

    return (<div className="controlswrap">
        {rows.map((row, idx) => (
            <div
                key={row.id}
                className="master column control"
                style={{
                    "--y": center_of(rows, idx, "size_h") + "%"
                } as CSSProperties}
            >
                <button className="add top" onClick={() => props.on_create?.(idx, "row", false)}>Add above</button>
                <button className="delete" onClick={() => props.on_delete?.(idx, "row")}>Delete</button>
                <button className="add bottom" onClick={() => props.on_create?.(idx, "row", true)}>Add below</button>
            </div>
        ))}

        {columns.map((col, idx) => (
            <div
                key={col.id}
                className="master row control"
                style={{
                    "--x": center_of(columns, idx, "size_w") + "%"
                } as CSSProperties}
            >
                <button className="add left" onClick={() => props.on_create?.(idx, "column", false)}>Add left</button>
                <button className="delete" onClick={() => props.on_delete?.(idx, "column")}>Delete</button>
                <button className="add right" onClick={() => props.on_create?.(idx, "column", true)}>Add right</button>
            </div>
        ))}
    </div>)
}