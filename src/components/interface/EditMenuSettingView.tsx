import { type EditMenuSetting, type EditMenuSettingParameter, type EditMenuValues } from "../typed/interface";
import { HexAlphaColorPicker } from "react-colorful";
import * as Switch from "@radix-ui/react-switch";

import "../../index.css";
import "../css/interface.css";
import checkicon from "../../assets/check.svg";
import crossicon from "../../assets/cross.svg";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { fit_to_screen, start_drag } from "./helpers";
import { ACCEPTED_IMAGE_FILETYPES, ERROR_TIMEOUT_ABORTED, ERROR_TOO_BIG, ERROR_UNALLOWED_FILETYPE, TIMEOUT_MS, upload_image } from "../../api";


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

    return <input className={["std-int-field", className].join(" ")} type="number" value={state.value}
        onChange={(e) => setter({ ...state, value: Number(e.target.value) })}
        step={parameter.step}
    />;
}

export const DecimalInteractor = IntegerInteractor;


export function TextInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "text") return null;
    return <textarea
        style={{maxWidth: "80%"}}
        className={["std-int-field", className].join(" ")}
        value={state.value}
        placeholder="Enter text here, markdown supported..."
        onChange={(e) => setter({ ...state, value: e.target.value })}
    />;
}


export function ToggleInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "toggle") return null;

    return (
        <Switch.Root
            className={["toggle-root-int", className].join(" ")}
            checked={state.value}
            onCheckedChange={(checked) => setter({...state, value: checked})}
        >
            <img src={state.value ? checkicon : crossicon} alt="" className="toggle-icon-int" />
            <Switch.Thumb className="toggle-thumb-int" />
        </Switch.Root>
    )
}


export function DropdownInteractor({ state, setter, className }: InteractorProps) {
    if (state.type !== "dropdown") return null;
    return (
        <select className={["std-int-field", className].join(" ")} value={state.value}
            onChange={(e) => setter({ ...state, value: Number(e.target.value) })}>
            {state.options.map((opt, i) => <option className="std-int-field" key={opt} value={i}>{opt}</option>)}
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
        className="eyedropper std-int-bttn"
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
        <div className={[className, "color-interactor"].join(" ")}>

            <input
                key={state.value}
                type="text"
                className="field-color-interactor std-int-field"
                defaultValue={state.value}

                onBlur={(ev) => {
                    setter({...state, value: ev.target.value});
                    ev.target.value = state.value;
                }}
                onKeyDown={(ev) => { if (ev.key === "Enter") ev.currentTarget.blur(); }}
            />

            <button
                type="button"
                className="bttn-color-interactor std-int-bttn"
                style={{ "--color": state.value } as CSSProperties}
                onClick={(ev) => {
                    ev.preventDefault();
                    set_menu_pos([ev.clientX, ev.clientY]);
                }}
            />
        </div>

        {menu_pos && createPortal(
            <div
            className={"editmenu-view color-interactor"}
                ref={fit_to_screen}
                style={{
                    "--x": menu_pos[0] + "px",
                    "--y": menu_pos[1] + "px",
                    display: "flex",
                    flexDirection: "column"
                } as CSSProperties}
            >
                <div className="top-handle">
                    <div className="drag-handle" onPointerDown={start_drag}>Color Pick</div>
                    <button className="closebttn" onClick={() => set_menu_pos(null)}></button>
                </div>

                <div style={{margin: "1rem", marginTop: 0, display: "flex", flexDirection: "column", gap: "0.5rem"}}>
                    <HexAlphaColorPicker
                        color={state.value}
                        onChange={(chex) => setter({ ...state, value: chex })}
                    />

                    <EyeDropperButton
                        on_pick={(hex) => setter({...state, value: hex})}                
                    />
                </div>
            </div>,
            document.body
        )}
        </>
    );
}

export function ImageInteractor({state, setter, className}: InteractorProps) {
    const latest = useRef({state, setter});
    const file_input = useRef<HTMLInputElement>(null);
    const [error, set_error] = useState("");
    const [disabled, set_disabled] = useState(false);
    
    latest.current = {state, setter};
    if (state.type !== "image") return null;

    const upload = async (file: File) => {
        set_error("");
        set_disabled(true);

        try {
            const updres = await upload_image(file, AbortSignal.timeout(TIMEOUT_MS));

            if (!updres.success || !updres.url) {
                switch (updres.errcode) {
                    case ERROR_TOO_BIG:
                        set_error("File size is too big! Maximum file size is 10 MB");
                        break;
                    
                    case ERROR_UNALLOWED_FILETYPE:
                        set_error("Only PNG, JPEG/JPG, and WEBP file allowed");
                        break;
                    
                    case ERROR_TIMEOUT_ABORTED:
                        set_error("The server takes too long or the request is aborted");
                        break;
                    
                    default:
                        set_error("Unknown/unhandled error received " + updres.errcode);
                        break;    
                }
                return;
            }

            const {state, setter} = latest.current;
            if (state.type === "image") setter({...state, value: updres.url});
        } catch {
            set_error("Upload failed");
        } finally {
            set_disabled(false);
        }
    }


    const on_paste = (ev: React.ClipboardEvent) => {
        const file = Array.from(ev.clipboardData.files).find((file) => file.type.startsWith("image/"));
        if (!file || disabled) return;

        ev.preventDefault();
        upload(file);
    }


    return (
        <div className={["image-interactor", className].join(" ")}>
            <input
                className="url"
                type="text"
                value={state.value}

                disabled={disabled}
                onPaste={(on_paste)}
                onChange={(ev) => setter({ ...state, value: ev.target.value })}
            />

            <div>
                <button disabled={disabled} onClick={() => file_input.current?.click()}>
                    {disabled ? "Uploading..." : "Upload image"}
                </button>

                <input
                    type="file"
                    ref={file_input}
                    
                    hidden
                    accept={ACCEPTED_IMAGE_FILETYPES.join(",")}
                    onChange={async (ev) => {
                        const file = ev.target.files?.[0];
                        ev.target.value = "";
                        if (file) upload(file);
                    }}
                />

                {error && <small className="error">{error}</small>}
            </div>
        </div>
    )
}


export function NullInteractor() {return (<div></div>)} // WIP thingies
const InteractorMap: Record<keyof EditMenuValues, Interactor> = {
    integer: IntegerInteractor,
    decimal: DecimalInteractor,
    text: TextInteractor,
    dropdown: DropdownInteractor,
    toggle: ToggleInteractor,
    color: ColorInteractor,
    image: ImageInteractor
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