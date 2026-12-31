import { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { SAVED_LUNCHBOXES_KEY, start_drag, type SavedLunchboxes } from "./helpers";
import { use_local_storage } from "../../helpers";
import { Schema_StrictMaster, type StrictMaster } from "../typed/strictschema";
import { createPortal } from "react-dom";

interface Props {
    on_close: () => void;
    on_set: (master: StrictMaster) => void;
}

export default function LoadDialogue(props: Props) {
    const [picked, set_picked] = useState("");
    const [show_cfload, set_show_cfload] = useState(false);
    const [errmsg, set_errmsg] = useState<string|null>(null);
    const [succmsg, set_succmsg] = useState<string|null>(null);
    const [name_cfdel, set_name_cfdel] = useState<string|null>(null);
    const [saved, set_saved] = use_local_storage<SavedLunchboxes>(SAVED_LUNCHBOXES_KEY, {});

    const names = Object.keys(saved);
    const savename = picked in saved ? picked : names[0] ?? ""
    const disabled = show_cfload || name_cfdel !== null || succmsg !== null;


    function load() {
        set_show_cfload(false);
        set_errmsg(null);

        const parsed = Schema_StrictMaster.safeParse(saved[savename]);
        
        if (!parsed.success) {
            set_errmsg("Lunchbox is corrupted!");
            return;
        }

        props.on_set(parsed.data);
        set_succmsg(`Successfully loaded lunchbox "${savename}`!);
    }

    function remove() {
        set_saved(
            Object.fromEntries((
                Object.entries(saved)
                .filter(([key]) => key !== name_cfdel)
            ))
        );

        set_name_cfdel(null);
        set_errmsg(null);
    }


    return createPortal((
        <div className="dialogue">
            <div className="top-handle">
                <div className="drag-handle" onPointerDown={start_drag}></div>
                <button onClick={props.on_close} className="closebttn">Close</button>
            </div>

            <div className="dialogue-content">
                <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                    <p>{names.length ? "Select a save" : "No saved lunchboxes yet!"}</p>

                    <select
                        value={savename}
                        disabled={disabled || !savename}
                        onChange={(ev) => {
                            set_picked(ev.target.value);
                            set_errmsg(null);
                        }}
                    >
                        {names.map((name) => <option key={name} value={name}>{name}</option>)}
                    </select>

                </div>

                <small className="stat succ" hidden={succmsg === null}>{succmsg}</small>
                <small className="stat err" hidden={errmsg === null}>{errmsg}</small>
                
                <button
                    onClick={() => set_name_cfdel(savename)}
                    disabled={disabled || !savename}
                >Delete</button>

                <button
                    onClick={() => set_show_cfload(true)}
                    disabled={disabled || !savename}
                >Load!</button>
            </div>

            {show_cfload && createPortal((
                <div className="dialogue">
                    <div className="top-handle">
                        <div className="drag-handle" onPointerDown={start_drag}></div>
                        <button onClick={() => set_show_cfload(false)}>Close</button>
                    </div>

                    <div className="dialogue-content">
                        <p>Are you sure want to load "{savename}"? It'll overwrite the current lunchbox.</p>

                        <div className="dialogue-yn">
                            <button className="option" onClick={load}>Load!</button>
                            <button className="option" onClick={() => set_show_cfload(false)}>Cancel!</button>
                        </div>
                    </div>
                </div>
            ), document.body)}

            {name_cfdel && createPortal((
                <div className="dialogue">
                    <div className="top-handle">
                        <div className="drag-handle" onPointerDown={start_drag}></div>
                        <button onClick={() => set_name_cfdel(null)}>Close</button>
                    </div>

                    <div className="dialogue-content">
                        <p>Are you sure want to delete "{name_cfdel}?" This action cannot be undone.</p>

                        <div className="dialogue-yn">
                            <button className="option" onClick={remove}>Delete!</button>
                            <button className="option" onClick={() => set_name_cfdel(null)}>Cancel</button>
                        </div>
                    </div>
                </div>
            ), document.body)}
        </div>
    ), document.body)
}