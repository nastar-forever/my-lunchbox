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
    menu_pos: [number, number] | null;

    on_close: () => void;
    on_change: (content: PartContent) => void;
    on_delete: (content: PartContent) => void;

    className?: string;
};

export function PartEditControls(props: Props) {
    const [create_pos, set_create_pos] = useState<[number, number] | null>(null);
    const [pinned, set_pinned] = useState(false);
    const { menu_pos, on_close } = props;
    const content = props.content;
    

    useEffect(() => {
        if (!create_pos && (!menu_pos || pinned)) return;

        function on_pointer_down(e: PointerEvent) {
            if ((e.target as Element).closest(".editmenu-view, .part-creator")) return;
            set_create_pos(null);

            if(!pinned) on_close();
        }

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [create_pos, menu_pos, pinned, on_close]);

    

    if (content.type === "reference") return null;
    const close_menu = () => {
        set_pinned(false);
        on_close();
    }


    return (
        <>
        {content.type === "empty" ? (
            <button
                className="part-bttn create-bttn"
                onClick={(ev) => set_create_pos([ev.clientX, ev.clientY])}
            ></button>
        ) : (
            <button
                className="part-bttn delete-bttn"
                onClick={() => {
                    close_menu();
                    props.on_delete(content);
                }}
            ></button>
        )}

        {create_pos && content.type === "empty" && (
            <PartCreator
                style={{
                    "--x": create_pos[0] + "px",
                    "--y": create_pos[1] + "px"
                } as CSSProperties}

                on_close={() => set_create_pos(null)}
                on_create={(type) => {
                    props.on_change(PART_DEFAULT_SETTINGS[type]);
                    set_create_pos(null);
                }}
            />
        )}

        {menu_pos && content.type !== "empty" && createPortal(
            <div
                className="editmenu-view"
                ref={fit_to_screen}
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px"
                } as CSSProperties}
            >
                <div className="top-handle">
                    <div className="drag-handle" onPointerDown={start_drag}>Part</div>
                    <button
                        className={"pinbttn" + (pinned ? " pinning" : "")}
                        onClick={() => set_pinned(!pinned)}
                    ></button>

                    <button className="closebttn" onClick={close_menu}></button>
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
        </>
    )
}