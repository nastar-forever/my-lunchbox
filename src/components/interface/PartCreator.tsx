import { type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { fit_to_screen } from "./helpers";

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
        } style={props.style} className={"part-creator " + props.className}>
            <button type="button" onClick={props.on_close}>Close</button>

            <div className="setting-view">
                <label htmlFor="part-type">Part type:</label>

                <select id="part-type" name="part_type" required>
                    <option value="text">Text</option>
                    <option value="image">Image</option>
                </select>

            </div>

            <button type="submit">Create</button>
        </form>, document.body)
}