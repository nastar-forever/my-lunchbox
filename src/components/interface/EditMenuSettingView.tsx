import { type EditMenuSetting, type EditMenuSettingParameter, type EditMenuValues } from "../typed/interface";
import { HexAlphaColorPicker } from "react-colorful";

import "../../index.css";
import "../css/interface.css";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { fit_to_screen } from "./helpers";


interface InteractorProps {
    state: EditMenuSetting,
    setter: React.Dispatch<React.SetStateAction<EditMenuSetting>>,
    parameter: EditMenuSettingParameter,
    className?: string
};

type Interactor = (props: InteractorProps) => React.ReactNode;


export function IntegerInteractor({ parameter, state, setter, className }: InteractorProps) {
    if (state.type !== "integer" && state.type !== "decimal") return null;
    if (parameter.type !== "integer" && parameter.type !== "decimal") return null;

    return <input className={className} type="number" value={state.value}
        onChange={(e) => setter({ ...state, value: Number(e.target.value) })}
        step={parameter.step}
    />;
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


export function EyeDropperButton({on_pick}: {on_pick: (hex: string) => void}) {
    if (!("EyeDropper" in window)) return null;

    const pick = async () => {
        try {
            const dropper = new (window as any).EyeDropper();
            const { sRGBHex } = await dropper.open();
            on_pick(sRGBHex);
        } catch {}
    }

    return <button
        className="eyedropper"
        onClick={pick}
    >Pick from screen</button>
}

export function ColorInteractor({ state, setter, className }: InteractorProps) {
    const [menu_pos, set_menu_pos] = useState<[number, number] | null>(null);

    useEffect(() => {
        if (!menu_pos) return;

        const on_pointer_down = (ev: PointerEvent) => {
            if (!(ev.target as Element).closest(".color-interactor")) {
                set_menu_pos(null);
            }
        };

        document.addEventListener("pointerdown", on_pointer_down);
        return () => document.removeEventListener("pointerdown", on_pointer_down);
    }, [menu_pos]);

    if (state.type !== "color") return null;

    return (
        <>
        <div style={{display: "flex", flexDirection: "row", gap: "0.2rem"}}>
            <input
                key={state.value}
                type="text"
                style={{maxWidth: "7rem"}}
                defaultValue={state.value}
                
                onBlur={(ev) => {
                    setter({...state, value: ev.target.value});
                    ev.target.value = state.value;
                }}
                onKeyDown={(ev) => { if (ev.key === "Enter") ev.currentTarget.blur(); }}
            />

            <button
                type="button"
                className="bttn-color-interactor"
                style={{ "--color": state.value } as CSSProperties}
                onClick={(ev) => {
                    ev.preventDefault();
                    set_menu_pos([ev.clientX, ev.clientY]);
                }}
            />
        </div>

        {menu_pos && createPortal(
            <div
                className={"editmenu-view color-interactor " + (className ?? "")}
                ref={fit_to_screen}
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px",
                    display: "flex",
                    flexDirection: "column"
                } as CSSProperties}
            >
                <HexAlphaColorPicker
                    color={state.value}
                    onChange={(chex) => setter({ ...state, value: chex })}
                />

                <EyeDropperButton
                    on_pick={(hex) => setter({...state, value: hex})}                
                />
            </div>,
            document.body
        )}
        </>
    );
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
    parameter: EditMenuSettingParameter;
};

export default function EditMenuSettingView({parameter, row, on_value}: Props) {
    const setter: InteractorProps["setter"] = (action) => {
        const next = typeof action === "function" ? action(row) : action;
        on_value(next.value);
    }

    const Interactor = InteractorMap[row.type];

    return (
        <label className="setting-view">
            <span className="title">{row.title}</span>
            <Interactor parameter={parameter} state={row} className="interactor" setter={setter} />
        </label>
    );
}