import { type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { fit_to_screen, start_drag } from "./helpers";

import "../../index.css";
import "../css/interface.css"


interface Props {
    on_create: (type: "text" | "image") => void;
    className?: string;
    style?: CSSProperties;
    on_close?: () => void;
};


export default function PartCreator(props: Props) {
    return createPortal(
        <form ref={fit_to_screen} onSubmit={
            (event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                props.on_create(data.get("part_type") as "text" | "image");
            }
        } style={props.style} className={["part-creator", props.className].join(" ")}>

            <div className="top-handle">
                <div className="drag-handle" onPointerDown={start_drag}>Creator</div>
                <button type="button" className="closebttn" onClick={props.on_close}></button>
            </div>

            <div style={{padding: "1rem"}}>
                <div className="setting-view" style={{gap: "0.5rem"}}>
                    <label htmlFor="part-type">Part type:</label>

                    <select id="part-type" className="std-int-field" name="part_type" required>
                        <option value="text">Text</option>
                        <option value="image">Image</option>
                    </select>

                </div>
                
                <button style={{marginTop: "1rem", width: "100%"}} type="submit">Create</button>
            </div>

        </form>, document.body)
}