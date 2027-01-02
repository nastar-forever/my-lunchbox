import { useState, useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { PART_DEFAULT_SETTINGS, PART_SETTINGS_DEFINITION } from "../typed/interface";
import EditMenuView from "../interface/EditMenuView";
import PartCreator from "../interface/PartCreator";
import { type PartContent } from "../typed/part";
import { fit_to_screen, start_drag } from "../interface/helpers";

import "../../index.css";
import "../css/part.css";


interface Props {
    content: PartContent;
    on_change: (content: PartContent) => void;
    on_delete: (content: PartContent) => void;

    className?: string;
};

export function PartEditControls(props: Props) {
    const [menu_pos, set_menu_pos] = useState<[number, number] | null>(null);
    const [pinned, set_pinned] = useState(false);
    const content = props.content;

    if (content.type === "reference") return null;

    const is_empty = content.type === "empty";

    useEffect(() => {
        if (!menu_pos || pinned) return;

        function on_pointer_down(e: PointerEvent) {
            const inside = (e.target as Element).closest(".editmenu-view, .part-creator");
            if (!inside) set_menu_pos(null);
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos, pinned]);

    return (
        <div className={"editpart " + props.className}>
            <button className="crtedt-bttn" onClick={(e) => set_menu_pos([e.clientX, e.clientY])}>
                {content.type !== "empty" ? <div className="create-bttn" /> : "Edit Content"}
            </button>

            <button className="control delete-bttn"
                onClick={() => props.on_delete(content)}
                disabled={content.type === "empty"}
            ></button>

            {menu_pos && is_empty && (
                <PartCreator
                    style={{
                        "--x": menu_pos[0] + "px",
                        "--y": menu_pos[1] + "px"
                    } as CSSProperties}

                    on_close={() => set_menu_pos(null)}
                    on_create={(type) => {
                        props.on_change(PART_DEFAULT_SETTINGS[type]);
                        set_menu_pos(null);
                    }}
                />
            )}

            {menu_pos && !is_empty && createPortal(
                <div
                    className="editmenu-view"
                    style={{
                        "--x": menu_pos[0] + "px",
                        "--y": menu_pos[1] + "px"
                    } as CSSProperties}
                    ref={fit_to_screen}
                >
                    <div className="top-handle">
                        <div className="drag-handle" onPointerDown={start_drag}>Part</div>
                        <button className={"pinbttn" + (pinned ? " pinning" : "")} onClick={() => set_pinned(!pinned)}></button>
                        <button className="closebttn" onClick={() => {set_menu_pos(null); set_pinned(false)}}></button>
                    </div>

                    <EditMenuView 
                        definitions={PART_SETTINGS_DEFINITION[content.type]}
                        values={content}

                        on_change={(key, val) => {
                            props.on_change({...content, [key]: val})
                        }}
                    />
                </div>, document.body
            )}
        </div>
    )
}