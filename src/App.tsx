// import { useState } from "react";
import { UniversalView } from "./components/Compartments"; 
import { create_compartment, create_part } from "./components/components";
import EditableMaster from "./components/EditableMaster";
import "./App.css";

// Test comps
const row1_children_fac = (w: number) => create_part(
    w, 100,
    "Hello?"
)

const row1 = create_compartment(
    100, 50,
    "row",
    [row1_children_fac(20), row1_children_fac(80)],
    [],
    "branch"
)

const row2 = create_part(
    100, 50,
    "Hello world!"
)

const master = create_compartment(
    70, 50,
    "column",
    [row1, row2],
    [],
    "master"
)


export default function App() {
    return (
        // <div className="app">
        // </div>

        <UniversalView node={master} />
    )
}