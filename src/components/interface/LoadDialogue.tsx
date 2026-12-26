import { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { SAVED_LUNCHBOXES_KEY, type SavedLunchboxes } from "./helpers";
import { use_local_storage } from "../../helpers";
import { Schema_StrictMaster, type StrictMaster } from "../typed/strictschema";

interface Props {
    on_close: () => void;
    on_set: (master: StrictMaster) => void;
}

export default function LoadDialogue(props: Props) {
    const [savename, set_savename] = useState("save");
    const [showconfirm, set_showconfirm] = useState(false);
    const [errmsg, set_errmsg] = useState<string|null>(null);
    const [succmsg, set_succmsg] = useState<string|null>(null);
    const [saved, _] = use_local_storage<SavedLunchboxes>(SAVED_LUNCHBOXES_KEY, {});

    function load(): boolean {
        const parseres = Schema_StrictMaster.safeParse(saved[savename]);
        if (!parseres.success) {
            set_errmsg("Lunchbox is corrupted!")
            return false;
        };

        props.on_set(parseres.data);
        return true;
    }

    function on_load() {
        if (savename in saved) {
            set_showconfirm(true);
        } else {
            const success = load();
            if (success) set_succmsg(`Successfully loaded lunchbox "${savename}"!`);
        }
    }

    return (
        <div className="dialogue">
            <button onClick={props.on_close} className="closebttn">Close</button>

            <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                <p>Enter save name</p>

                <select disabled={showconfirm || succmsg !== null} onChange={(ev) => set_savename(ev.target.value)}>
                    {Object.keys(saved).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                </select>
            </div>

            <small className="stat succ" hidden={succmsg === null}>{succmsg}</small>
            <small className="stat err" hidden={errmsg === null}>{errmsg}</small>

            <button onClick={on_load} disabled={showconfirm || succmsg !== null}>Load!</button>

            {showconfirm && (
                <div className="dialogue">
                    <p>Are you sure want to load "{savename}"? It'll overwrite the current lunchbox.</p>

                    <div className="dialogue-yn">
                        <button className="option" onClick={() => {
                            const success = load();
                            set_showconfirm(false);

                            if (success) set_succmsg(`Successfully loaded lunchbox "${savename}"!`);
                        }}>Load!</button>
                        <button className="option" onClick={() => set_showconfirm(false)}>Cancel!</button>
                    </div>
                </div>
            )}
        </div>
    )
}