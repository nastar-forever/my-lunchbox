import type { CSSProperties } from "react";
import type { Compartment } from "../typed/compartment";
import { type Direction, span_formula } from "../typed/finder";;

interface Props {
    root: Compartment;
    on_create?: (idx: number, dir: Direction, forward: boolean) => void;
    on_delete?: (idx: number, dir: Direction) => void;
    can_create?: (dir: Direction) => boolean;
}

export default function MasterCompartmentEditControls(props: Props) {
    const rows = props.root.children;
    const columns = rows[0].type === "part" ? [] : rows[0].children;

    const row_able = props.can_create === undefined || props.can_create("row");
    const col_able = props.can_create === undefined || props.can_create("column");

    return (<div className="controlswrap">
        {rows.map((row, idx) => (
            <div
                key={row.id}
                className="master column control"
                style={
                    span_formula(rows, idx, "size_h") as CSSProperties
                }
            >
                <button className="add top" disabled={!row_able} onClick={() => props.on_create?.(idx, "row", false)}>+</button>
                <button className="delete"onClick={() => props.on_delete?.(idx, "row")} disabled={rows.length <= 1}>-</button>
                <button className="add bottom" disabled={!row_able} onClick={() => props.on_create?.(idx, "row", true)}>+</button>
            </div>
        ))}

        {columns.map((col, idx) => (
            <div
                key={col.id}
                className="master row control"
                style={
                    span_formula(columns, idx, "size_w") as CSSProperties
                }
            >
                <button className="add left" disabled={!col_able} onClick={() => props.on_create?.(idx, "column", false)}>+</button>
                <button className="delete" onClick={() => props.on_delete?.(idx, "column")} disabled={columns.length <= 1}>-</button>
                <button className="add right" disabled={!col_able} onClick={() => props.on_create?.(idx, "column", true)}>+</button>
            </div>
        ))}
    </div>)
}