// import { useState } from "react";
import { UniversalView } from "./components/Compartments";
import { create_compartment, DEFAULT_BOUNDS, merge_nodes, resize_pair, split_node, type Edge, type EditMenu } from "./components/components";
import "./App.css";
import { useState, type CSSProperties } from "react";
import { CompartmentEditControls, EDIT_WRAP_CLASS, create_resize_profile, calc_new_a_portion } from "./components/EditableCompartment";
import { create_editable_part, PartCreator, EditMenuView } from "./components/EditablePart";


const TEST_EDIT_MENU: EditMenu = {
    part_type: "text",
    part_settings: [
        {
            title: "Lorem ipsum",
            type: "integer",
            value: 1,
            bound: DEFAULT_BOUNDS.integer
        },
        {
            title: "Dolor sit amet",
            type: "decimal",
            value: 0.3,
            bound: DEFAULT_BOUNDS.decimal
        },
        {
            title: "IDK #1",
            type: "text",
            value: "hello world!",
            bound: DEFAULT_BOUNDS.text
        },
        {
            title: "IDK #2",
            type: "dropdown",
            value: 0,
            options: {
                opt1: "OPT 1",
                opt2: "OPT 2",
                opt3: "OPT 3"
            },
            bound: DEFAULT_BOUNDS.dropdown
        },
        {
            title: "IDK #3",
            type: "toggle",
            value: false,
            bound: DEFAULT_BOUNDS.toggle
        }
    ],

    filter_settings: []
}


export default function App() {
    const [partcreator_disabled, set_partcreator_disabled] = useState(true);
    const [partcreator_pos, set_partcreator_pos] = useState([0, 0]);

    const child = create_compartment(
        100, 50,
        "column",
        [create_editable_part({
            on_create: (ev) => {
                set_partcreator_disabled(false);
                set_partcreator_pos([ev.clientX, ev.clientY]);
            }
        })]
    )

    const master = create_compartment(
        70, 50,
        "row",
        [child],
        [],
        "master"
    )

    const [master_val, master_set] = useState(master);

    function on_grab(event: React.PointerEvent<HTMLButtonElement>, edge: Edge, at_after: boolean) {
        const axis = (ev: PointerEvent) => edge.parent.direction === "row" ? ev.clientX : ev.clientY;
        const profile = create_resize_profile(axis(event.nativeEvent), edge, at_after);

        if (!profile) return;

        const on_move = (ev: PointerEvent) => {
            const new_a = calc_new_a_portion(axis(ev), profile);
            master_set((old) => resize_pair(old, profile.a_id, profile.b_id, new_a));
        }

        const on_release = () => {
            window.removeEventListener("pointermove", on_move);
            window.removeEventListener("pointerup", on_release);
        }

        window.addEventListener("pointermove", on_move);
        window.addEventListener("pointerup", on_release);
    }
    
    return (
        // <div className="app">
        // </div>
        <div>
            <PartCreator
                style={{
                    "--x": partcreator_pos[0] + "px",
                    "--y": partcreator_pos[1] + "px"
                } as CSSProperties}
                className={partcreator_disabled ? "disabled" : ""
            } />

            <EditMenuView className="disabled" menu={TEST_EDIT_MENU} />

            <UniversalView className={EDIT_WRAP_CLASS} node={master_val} extra_components={
                (node) => (
                    <CompartmentEditControls root={master_val} node={node}
                        on_split={(dir, append) => (
                            master_set((old) => split_node(old, node.id, dir, append, create_editable_part))
                        )} on_delete={() => (
                            master_set((old) => merge_nodes(old, node.id))
                        )} on_grab={on_grab}
                    />
                )} />
        </div>
    )
}