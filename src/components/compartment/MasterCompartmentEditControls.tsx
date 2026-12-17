import type { CSSProperties } from "react";
import type { Compartment } from "../typed/compartment";
import type { Direction } from "../typed/finder";

interface Props {
    root: Compartment;
    on_create?: (idx: number, dir: Direction, forward: boolean) => void;
    on_delete?: (idx: number, dir: Direction) => void;
}

export default function MasterCompartmentEditControls(props: Props) {
    function center_of(idx: number, dir: Direction) {
        const s = dir === "row" ? "size_w" : "size_h";

        return (props.root.children
            .slice(0, idx)
            .reduce((acc, child) => acc + child[s], 0)
        + props.root.children[idx][s] / 2)
    }

    return (<div className="controlswrap">
        {props.root.children.map((_, idx) => (
            <div
                key={crypto.randomUUID()}
                className="master column control"
                style={{
                    "--y": center_of(idx, "column") + "%"
                } as CSSProperties}
            >
                <button className="add top" onClick={() => props.on_create?.(idx, "column", false)}>Add above</button>
                <button className="delete" onClick={() => props.on_delete?.(idx, "column")}>Delete</button>
                <button className="add bottom" onClick={() => props.on_create?.(idx, "column", true)}>Add below</button>
            </div>
        ))}

        {props.root.children[0].type === "part" ? null :
            props.root.children[0].children.map((_, idx) => (
                <div
                    key={crypto.randomUUID()}
                    className="master row control"
                    style={{
                        "--x": center_of(idx, "row") + "%"
                    } as CSSProperties}
                >
                    <button className="add left" onClick={() => props.on_create?.(idx, "row", false)}>Add left</button>
                    <button className="delete" onClick={() => props.on_delete?.(idx, "row")}>Delete</button>
                    <button className="add right" onClick={() => props.on_create?.(idx, "row", true)}>Add right</button>
                </div>
            )
        )}
    </div>)
}