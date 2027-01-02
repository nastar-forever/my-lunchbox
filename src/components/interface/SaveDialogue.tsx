import { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { SAVED_LUNCHBOXES_KEY, start_drag, type SavedLunchboxes } from "./helpers";
import { use_local_storage } from "../../helpers";
import type { StrictMaster } from "../typed/strictschema";
import { createPortal } from "react-dom";

import saveicon from "./../../assets/save.svg"

interface Props {
    on_close: () => void;
    master: StrictMaster;
}

export default function SaveDialogue(props: Props) {
    const [savename, set_savename] = useState("");
    const [showconfirm, set_showconfirm] = useState(false);
    const [succmsg, set_succmsg] = useState<string|null>(null);
    const [saved, set_saved] = use_local_storage<SavedLunchboxes>(SAVED_LUNCHBOXES_KEY, {});

    const disabled = showconfirm || succmsg !== null;
    
    function on_sv() {
        if (!savename.length) return;

        if (savename in saved) {
            set_showconfirm(true);
        } else {
            set_saved({...saved, [savename]: props.master});
            set_succmsg(`Successfully saved lunchbox "${savename}"!`);
        }
    }

    return createPortal((
        <div className="dialogue">
            <div className="top-handle">
                <div className="drag-handle" onPointerDown={start_drag}>
                    <img src={saveicon} className="dialogue-icon" alt="" />
                    <div>Save</div>
                </div>
                <button onClick={props.on_close} className="closebttn"></button>
            </div>

            <div className="dialogue-content">
                <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                    <p>Enter save name</p>
                    <input type="text"
                        disabled={disabled}
                        onChange={(ev) => set_savename(ev.target.value)}
                        className="std-int-field"
                    />
                </div>

                <small className="stat succ" hidden={succmsg === null}>{succmsg}</small>

                <button className="std-int-bttn" onClick={on_sv} disabled={disabled || !savename.length}>Save!</button>
            </div>

            {showconfirm && createPortal((
                <div className="dialogue">
                    <div className="top-handle">
                        <div className="drag-handle" onPointerDown={start_drag}></div>
                        <button className="closebttn" onClick={() => set_showconfirm(false)}></button>
                    </div>

                    <div className="dialogue-content">
                        <p>Save name "{savename}" already exists! Are you sure want to overwrite?</p>

                        <div className="dialogue-yn">
                            <button className="option std-int-bttn danger" onClick={() => {
                                set_saved({...saved, [savename]: props.master});
                                set_showconfirm(false);
                                set_succmsg(`Successfully overwrote lunchbox "${savename}"!`)
                            }}>Overwrite!</button>
                            <button className="option std-int-bttn" onClick={() => set_showconfirm(false)}>Cancel!</button>
                        </div>
                    </div>
                </div>
            ), document.body)}
        </div>
    ), document.body);
}