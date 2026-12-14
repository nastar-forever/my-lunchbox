import { type PartContent } from "../typed/part";
import EditMenuSettingView from "./EditMenuSettingView";
import { type EditMenuSetting, type AnyDef, SETTING_DEFINITIONS } from "../typed/interface";

import "../../index.css";
import "../css/interface.css";


interface Props {
    content: PartContent;
    on_change: (content: PartContent) => void;
    className?: string;
};

export default function EditMenuView({className, content, on_change}: Props) {
    const values = content as Record<string, any>;
    const defs = SETTING_DEFINITIONS[content.type] as AnyDef[];

    return (
        <div className={"editmenu-rows " + className}>{
            defs.map((def) => (
                <EditMenuSettingView
                    key={def.key}
                    row={{
                        ...def,
                        value: values[def.key]
                    } as EditMenuSetting}

                    on_value={(raw) => {
                        const {new_value} = def.bound(raw);

                        if (new_value !== null) {
                            on_change({
                                ...content,
                                [def.key]: new_value
                            } as PartContent)
                        }
                    }}
                />
            ))
        }</div>
    )
}