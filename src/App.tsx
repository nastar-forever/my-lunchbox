// import { useState } from "react";
import { UniversalView } from "./components/Compartments";
import { create_compartment, split_node } from "./components/components";
import "./App.css";
import { useState } from "react";
import { SplitGrabControls, create_editable_part, EDIT_WRAP_CLASS } from "./components/EditableCompartment";

function factory() {
    return create_compartment(
        100, 20,
        "row",
        [create_editable_part()]
    );
}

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
    
    return (
        // <div className="app">
        // </div>
        <div>
            <UniversalView className={EDIT_WRAP_CLASS} node={master_val} extra_components={(node) => (
                <SplitGrabControls on_split={(dir, append) => (
                    master_set((old) => split_node(old, node.id, dir, append, factory))
                )} />
            )} />
        </div>
    )
}