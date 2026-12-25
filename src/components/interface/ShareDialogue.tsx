import React, { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { check_validity as check_availability } from "../../api";

export interface DialogueReport {
    success: boolean,
    message: React.ReactNode
}

interface Props {
    on_success: (lbname: string) => Promise<DialogueReport>;
    on_close: () => void;
};

export default function ShareDialogue(props: Props) {
    const [name, set_name] = useState("name");
    const [errmsg, set_errmsg] = useState<React.ReactNode>(null);
    const [succmsg, set_succmsg] = useState<React.ReactNode>(null);
    const [disabled, set_disabled] = useState(false);

    async function on_share() {
        set_errmsg(null);
        set_disabled(true);

        if (!/^[a-z0-9_]+$/.test(name)) {
            set_errmsg("Name can only contain lowercase alphanumeric characters and underscore (_)");
            set_disabled(false);
            return;
        }

        if (name.length < 3 || name.length > 20) {
            set_errmsg("Name length must at least be three characters and cannot exceed 20 characters");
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
            set_errmsg("Name already exist");
            set_disabled(false);
            return;
        }

        const rep = await props.on_success(name);
        if (rep.success) {
            set_succmsg(rep.message);
            set_disabled(true);

        } else set_errmsg(rep.message);
    }

    return (
        <div className="dialogue">
            <button onClick={props.on_close} className="closebttn">Close</button>

            <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                <p>Enter Lunchbox name</p>
                <input type="text"
                    onChange={(ev) => set_name(ev.target.value)}
                />
            </div>

            <div className="stat err" hidden={errmsg === null}>
                <p>{errmsg}</p>
            </div>

            <div className="stat succ" hidden={succmsg === null}>
                <p>{succmsg}</p>
            </div>

            <button onClick={on_share} disabled={disabled}>Share!</button>
        </div>
    )
}