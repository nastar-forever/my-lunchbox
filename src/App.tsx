// import { useState } from "react";
import { UniversalView } from "./components/Compartments";
import { create_compartment, merge_nodes, resize_pair, split_node, type Edge } from "./components/components";
import "./App.css";
import { useState } from "react";
import { EditControls, create_editable_part, EDIT_WRAP_CLASS, create_resize_profile, calc_new_a_portion } from "./components/EditableCompartment";

const child = create_compartment(
    100, 50,
    "column",
    [create_editable_part()]
)

const master = create_compartment(
    70, 50,
    "row",
    [child],
    [],
    "master"
)


export default function App() {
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
            <UniversalView className={EDIT_WRAP_CLASS} node={master_val} extra_components={
                (node) => (
                    <EditControls root={master_val} node={node} on_split={(dir, append) => (
                        master_set((old) => split_node(old, node.id, dir, append, create_editable_part))

                    )} on_delete={() => (
                        master_set((old) => merge_nodes(old, node.id))
                    )} on_grab={on_grab}/>
                )} />
        </div>
    )
}