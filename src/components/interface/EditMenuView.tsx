import EditMenuSettingView from "./EditMenuSettingView";
import { type EditMenuSetting, type AnyDef } from "../typed/interface";

import "../../index.css";
import "../css/interface.css";


interface Props {
    definitions: AnyDef[],
    values: Record<string, any>,
    on_change: (key: string, changed: unknown) => void;
    className?: string;
};

export default function EditMenuView({className, definitions, values, on_change}: Props) {
    return (
        <div className={"editmenu-rows " + className || ""}>{
            definitions.map((def) => (
                <EditMenuSettingView 
                    key={def.key}
                    row={{...def, value: values[def.key]} as EditMenuSetting}
                    parameter={def}

                    on_value={(raw) => {
                        const {new_value} = def.bound(raw, def);
                        if (new_value !== null) on_change(def.key, new_value);
                    }}
                />    
            ))
        }</div>
    )
}