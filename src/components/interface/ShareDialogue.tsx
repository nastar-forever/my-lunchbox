import { useState } from "react";
import "../../index.css";
import "../css/interface.css";
import { check_validity as check_availability } from "../../api";

interface Props {
    on_success: (lbname: string) => void;
};

export default function ShareDialogue(props: Props) {
    const [name, set_name] = useState("name");
    const [errmsg, set_errmsg] = useState<null|string>(null);

    async function on_share() {
        if (!/^[a-z0-9_]+$/.test(name)) {
            set_errmsg("Name can only contain lowercase alphanumeric characters and underscore (_)");
            return;
        }

        if (name.length < 3 || name.length > 20) {
            set_errmsg("Name length must at least be three characters and cannot exceed 20 characters");
            return;
        }

        const res = await check_availability(name);
        if (!res.success) {
            set_errmsg(res.errmsg);
            return;
        }

        if (!res.accepted) {
            set_errmsg("Name already exist");
            return;
        }

        props.on_success(name);
    }

    return (
        <div className="dialogue">
            <button className="closebttn">Close</button>

            <div className="field" style={{flexDirection: "column", gap: "0.2rem"}}>
                <p>Enter Lunchbox name</p>
                <input type="text"
                    onChange={(ev) => set_name(ev.target.value)}
                />
            </div>

            <div className="err" hidden={errmsg === null}>
                <p>{errmsg}</p>
            </div>

            <button onClick={on_share}>Share!</button>
        </div>
    )
}