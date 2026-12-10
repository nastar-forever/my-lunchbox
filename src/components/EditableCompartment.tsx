import "../index.css";
import "./css/EditableCompartment.css";

import {update_node, type Children, type Compartment, type Direction} from "./components";
import {UniversalView} from "./Compartments";
import { useState } from "react";

interface Props {
    node: Compartment,
    parent: Compartment,
    factory: () => Compartment,
    // size_w?: number,
    // size_h?: number
};

export default function EditableCompartment(props: Props) {
    const [comp, set_comp] = useState(props.node);

    function split(node: Compartment, parent: Compartment, dir: Direction, to_right = true, def_size: number = 20): Children {
        const created = props.factory();
        let out: Children = [];

        if (dir === node.direction) {
           out = to_right ? [...node.children, created] : [created, ...node.children];

        } else {
            const s = dir === "column" ? "size_h" : "size_w";
            const factor = def_size / parent.children.length;

            const tba = parent.children.map((child) => ({...child, [s]: child[s] - factor}));

            out = to_right ? [...tba, created] : [created, ...tba];
        }
        return out;
    }

    function splitwrapper(id: string, dir: Direction, to_right: boolean = true) {
        set_comp((node) => (
            update_node(node, id, (n) => ({
                ...n,
                children: split(props.node, props.parent, dir, to_right)
            })) as Compartment
        ));
    }

    return (
        <div>
            <UniversalView node={comp} />

            <div className="left">
                <button className="grab">.</button>
                <button className="split" onClick={() => {
                    splitwrapper(comp.id, "row", false)
                }}>+</button>
            </div>
            <div className="right">
                <button className="grab">.</button>
                <button className="split" onClick={() => {
                    splitwrapper(comp.id, "row", true)
                }}>+</button>
            </div>
            <div className="top">
                <button className="grab">.</button>
                <button className="split" onClick={() => {
                    splitwrapper(comp.id, "column", false)
                }}>+</button>
            </div>
            <div className="bottom">
                <button className="grab">.</button>
                <button className="split" onClick={() => {
                    splitwrapper(comp.id, "column", true)
                }}>+</button>
            </div>
        </div>
    )
}