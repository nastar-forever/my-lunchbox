import { type EditMenuSetting, type EditMenuValues } from "../typed/interface";
import { HexAlphaColorPicker } from "react-colorful";

import "../../index.css";
import "../css/interface.css";


interface InteractorProps {
    state: EditMenuSetting,
    setter: React.Dispatch<React.SetStateAction<EditMenuSetting>>,
    className?: string
};

type Interactor = (props: InteractorProps) => React.ReactNode;


export function IntegerInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "integer" && state.type !== "decimal") return null;
    return <input className={className} type="number" value={state.value}
        onChange={(e) => setter({ ...state, value: Number(e.target.value) })} />;
}

export const DecimalInteractor = IntegerInteractor;


export function TextInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "text") return null;
    return <input className={className} type="text" value={state.value}
        onChange={(e) => setter({ ...state, value: e.target.value })} />;
}


export function ToggleInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "toggle") return null;
    return <input className={className} type="checkbox" checked={state.value}
        onChange={(e) => setter({ ...state, value: e.target.checked })} />;
}


export function DropdownInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "dropdown") return null;
    return (
        <select className={className} value={state.value}
            onChange={(e) => setter({ ...state, value: Number(e.target.value) })}>
            {state.options.map((opt, i) => <option key={opt} value={i}>{opt}</option>)}
        </select>
    );
}

export function ColorInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "color") return null;

    return (
        <HexAlphaColorPicker
            className={className}
            color={state.value}
            onChange={(chex) => {
                setter({...state, value: chex});
            }}
        />
    )
}

export function NullInteractor() {return (<div></div>)} // WIP thingies
const InteractorMap: Record<keyof EditMenuValues, Interactor> = {
    integer: IntegerInteractor,
    decimal: DecimalInteractor,
    text: TextInteractor,
    dropdown: DropdownInteractor,
    toggle: ToggleInteractor,
    color: ColorInteractor
}


interface Props {
    row: EditMenuSetting;
    on_value: (value: unknown) => void;
};

export default function EditMenuSettingView({row, on_value}: Props) {
    const setter: InteractorProps["setter"] = (action) => {
        const next = typeof action === "function" ? action(row) : action;
        on_value(next.value);
    }

    return (
        <label className="setting-view">
            <span className="title">{row.title}</span>
            {InteractorMap[row.type]({
                state: row,
                className: "interactor",
                setter
            })}
        </label>
    );
}