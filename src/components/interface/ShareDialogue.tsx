import React, { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { check_validity as check_availability } from "../../api";
import { createPortal } from "react-dom";
import { start_drag } from "./helpers";

import shareicon from "./../../assets/share.svg"


export interface ShareDialogueReport {
    success: boolean,
    message: React.ReactNode
}

interface Props {
    on_success: (lbname: string, title: string, author: string) => Promise<ShareDialogueReport>;
    on_close: () => void;
};

export default function ShareDialogue(props: Props) {
    const [name, set_name] = useState("name");
    const [author, set_author] = useState("anonymous");
    const [title, set_title] = useState("Untitled Lunchbox");
    const [errmsg, set_errmsg] = useState<React.ReactNode>(null);
    const [succmsg, set_succmsg] = useState<React.ReactNode>(null);
    const [disabled, set_disabled] = useState(false);

    async function on_share() {
        set_errmsg(null);
        set_disabled(true);

        if (!/^[a-z0-9_]+$/.test(name)) {
            set_errmsg("Lunchbox name can only contain lowercase alphanumeric characters and underscore (_)");
            set_disabled(false);
            return;
        }

        if ([author, name].some((n) => n.length < 3 || n.length > 20)) {
            set_errmsg("Lunchbox name and your name length must at least be three characters and cannot exceed 20 characters");
            set_disabled(false);
            return;
        }
        
        if (title.length > 50) {
            set_errmsg("Lunchbox title length cannot exceed 50 characters");
            set_disabled(false);
            return;
        }

        const res = await check_availability(name);
        if (!res.success) {
            set_errmsg(res.errmsg);
            set_disabled(false);
            return;
        }

        if (!res.accepted) {
            set_errmsg("Lunchbox name already exist");
            set_disabled(false);
            return;
        }

        const rep = await props.on_success(name, title, author);
        if (rep.success) set_succmsg(rep.message)
        else set_errmsg(rep.message);

        set_disabled(rep.success);
    }

    return createPortal((
        <div className="dialogue">
            <div className="top-handle">
                <div className="drag-handle" onPointerDown={start_drag}>
                    <img src={shareicon} alt="" className="dialogue-icon" />
                    <div>Share</div>
                </div>
                <button onClick={props.on_close} className="closebttn"></button>
            </div>

            <div className="dialogue-content">
                <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                    <p>Enter Lunchbox name</p>
                    <input type="text"
                        className="std-int-field"
                        onChange={(ev) => set_name(ev.target.value)}
                    />
                </div>

                <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                    <p>Enter Lunchbox title</p>
                    <input type="text"
                        className="std-int-field"
                        defaultValue={"Untitled Lunchbox"}
                        onChange={(ev) => set_title(ev.target.value)}
                    />
                </div>

                <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                    <p>Enter your name</p>
                    <input type="text"
                        className="std-int-field"
                        defaultValue={"anonymous"}
                        onChange={(ev) => set_author(ev.target.value)}
                    />
                </div>

                <div className="stat err" hidden={errmsg === null}>
                    <p>{errmsg}</p>
                </div>

                <div className="stat succ" hidden={succmsg === null}>
                    <p>{succmsg}</p>
                </div>

                <button style={{marginTop: "1rem"}} className="std-int-bttn" onClick={on_share} disabled={disabled}>Share!</button>
            </div>
        </div>
    ), document.body)
}