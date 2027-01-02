import type { CSSProperties } from "react";
import type { Compartment } from "../typed/compartment";
import { type Direction, span_formula } from "../typed/finder";import type { LineHoverProfile } from "../part/helpers";;

import "./../css/compartment.css"


interface Props {
    root: Compartment;
    on_create?: (idx: number, dir: Direction, forward: boolean) => void;
    on_delete?: (idx: number, dir: Direction) => void;
    can_create?: (dir: Direction) => boolean;
    on_hover?: (profile: LineHoverProfile|null) => void;

    on_grab?: (event: React.PointerEvent<HTMLButtonElement>) => void;
    on_size_reset?: () => void;
}

export default function MasterCompartmentEditControls(props: Props) {
    const rows = props.root.children;
    const columns = rows[0].type === "part" ? [] : rows[0].children;

    const row_able = props.can_create === undefined || props.can_create("row");
    const col_able = props.can_create === undefined || props.can_create("column");

    const cue = (action: LineHoverProfile["action"], dir: Direction, idx: number, forward: boolean = false) => ({
        onPointerEnter: (ev: React.PointerEvent<HTMLButtonElement>) => {
            if (!ev.currentTarget.disabled) props.on_hover?.({action, dir, idx, forward});
        },

        onPointerLeave: () => props.on_hover?.(null),
        onClickCapture: () => props.on_hover?.(null)
    });

    return (<div className="controlswrap">
        {rows.map((row, idx) => (
            <div
                key={row.id}
                className="master column control"
                style={
                    span_formula(rows, idx, "size_h") as CSSProperties
                }
            >
                <button {...cue("add", "row", idx, false)} className="add top" disabled={!row_able} onClick={() => props.on_create?.(idx, "row", false)}></button>
                <button {...cue("delete", "row", idx)} className="delete"onClick={() => props.on_delete?.(idx, "row")} disabled={rows.length <= 1}></button>
                <button {...cue("add", "row", idx, true)} className="add bottom" disabled={!row_able} onClick={() => props.on_create?.(idx, "row", true)}></button>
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
                <button {...cue("add", "column", idx, false)} className="add left" disabled={!col_able} onClick={() => props.on_create?.(idx, "column", false)}></button>
                <button {...cue("delete", "column", idx)} className="delete" onClick={() => props.on_delete?.(idx, "column")} disabled={columns.length <= 1}></button>
                <button {...cue("add", "column", idx, true)} className="add right" disabled={!col_able} onClick={() => props.on_create?.(idx, "column", true)}></button>
            </div>
        ))}

        <div className="master grab" style={{display: "flex", flexDirection: "row", gap: "1rem"}}>
            <button className="master-grab" onPointerDown={props.on_grab}></button>
            <button className="master-grab-reset" onPointerDown={props.on_size_reset}></button>
        </div>
    </div>)
}