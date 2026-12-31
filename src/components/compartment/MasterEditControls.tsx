import { useEffect, useState, type CSSProperties } from "react";
import "../../index.css";
import "../css/interface.css";
import type { Compartment } from "../typed/compartment";
import type { CompartmentOverrides } from "../typed/properties";
import { createPortal } from "react-dom";
import { fit_to_screen, start_drag } from "../interface/helpers";
import { MASTER_PROPS_DEFINITION } from "../typed/interface";
import { find_actual_props } from "../typed/finder";
import EditMenuView from "../interface/EditMenuView";

interface Props {
    root: Compartment,
    on_override: (override: CompartmentOverrides) => void;
}


export default function MasterEditControls(props: Props) {
    const [menu_pos, set_menu_pos] = useState<[number, number]|null>(null);
    const [pinned, set_pinned] = useState(false);

    useEffect(() => {
        if (!menu_pos || pinned) return;

        const on_pointer_down = (ev: PointerEvent) => {
            if (!(ev.target as Element).closest(".editmenu-view")) set_menu_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos, pinned]);

    return (
        <>
        <button
            onClick={(ev) => set_menu_pos([ev.clientX, ev.clientY])}
        >Edit Lunchbox</button>

        {menu_pos && createPortal(
            <div
                className="editmenu-view"
                ref={fit_to_screen}
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px"
                } as CSSProperties}
            >
                <div className="top-handle">
                    <div className="drag-handle" onPointerDown={start_drag}>Master</div>
                    <button onClick={() => set_pinned(!pinned)}>{pinned ? "Pinned" : "Pin"}</button>
                    <button onClick={() => {
                        set_menu_pos(null);
                        set_pinned(false);
                    }}>Close</button>
                </div>

                <EditMenuView
                    definitions={MASTER_PROPS_DEFINITION}
                    values={find_actual_props(props.root, props.root.id)}
                    on_change={(key, val) => props.on_override({[key]: val})}
                />
            </div>, document.body
        )}
        </>
    )
}