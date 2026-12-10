// import { useState } from "react";
import { UniversalView } from "./components/Compartments";
import { create_compartment } from "./components/components";
import EditableCompartment from "./components/EditableCompartment";
import "./App.css";

function factory() {
    return create_compartment(
        100, 20,
        "row"
    );
}

const child = create_compartment(
    100, 50,
    "column"
)

const master = create_compartment(
    70, 50,
    "row",
    [child],
    [],
    "master"
)


export default function App() {
    return (
        // <div className="app">
        // </div>

        <div>
            <UniversalView node={master}>
                <EditableCompartment node={child} parent={master} factory={factory} />
            </UniversalView>
        </div>
    )
}