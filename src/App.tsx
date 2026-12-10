// import { useState } from "react";
import { UniversalView } from "./components/Compartments"; 
import { create_compartment, create_part } from "./components/components";
import "./App.css";

// Test comps
const row1_children = create_part(
    0.2, undefined,
    "Hello?"
)

const row1 = create_compartment(
    1, 0.5,
    "row",
    [row1_children, row1_children],
    [],
    "branch"
)

const row2 = create_part(
    0.8, undefined,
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