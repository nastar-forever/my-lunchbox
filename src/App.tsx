import React, { useState, type CSSProperties } from "react";
import UniversalView from "./components/UniversalView";
import { find_anchoring, /*type Direction,*/ type Edge, find_span } from "./components/typed/finder";
import { create_editable_part, create_part } from "./components/typed/part";
import { type Node, create_compartment/*, type Compartment*/ } from "./components/typed/compartment";
import { calc_new_a_portion, create_resize_profile, EDIT_WRAP_CLASS } from "./components/compartment/helpers";

import "./App.css";
import "./index.css";
// import { produce } from "immer";
// import MasterCompartmentEditControls from "./components/compartment/MasterCompartmentEditControls";
import BranchCompartmentEditControls from "./components/compartment/BranchCompartmentEditControls";
import { resize_pair } from "./components/typed/manipulators";

const n_child = (clen = 1) => create_compartment(
    100, 100,
    "row",
    Array.from({length: clen}, () => ({
        ...create_editable_part(),
        size_w: 100 / clen
    }))
)

const master = create_compartment(
    70, 50,
    "column",
    [n_child()],
    [],
    "master"
)

const real = {
    ...create_part(
        20, 100,
        {
            type: "empty"
        }
    )
}

const mockmaster = create_compartment(
    70, 50,
    "column",
    [
        create_compartment(
            100, 50,
            "row",
            [
                real,
                create_part(
                    80, 100,
                    {
                        type: "reference",
                        anchor_id: real.id
                    }
                )
            ]
        ),

        create_compartment(
            100, 50,
            "row",
            [
                create_part(
                    80, 100,
                    {
                        type: "reference",
                        anchor_id: real.id
                    }
                ),
                create_part(
                    20, 100,
                    {
                        type: "reference",
                        anchor_id: real.id
                    }
                )
            ]
        )
    ],
    [],
    "master"
)



export default function App() {
    const [master_val, master_set] = useState(master);
    
    // function set_content(id: string, content: PartContent) {
    //     master_set((old) => produce(old, (draft) => {
    //         const node = find_node(draft, id);
    //         if (node && node.type === "part") node.content = content;
    //     }));
    // }

    // function apply_props_ov(id: string, overrides: CompartmentOverrides) {
    //     master_set((old) => produce(old, (draft) => {
    //         const node = find_node(draft, id);
    //         if (node && node.type !== "part") Object.assign(node.properties, overrides);
    //     }));
    // }

    // function reset_props(id: string, delkeys: keyof CompartmentOverrides) {
    //     master_set((old) => produce(old, (draft) => {
    //         const node = find_node(draft, id);
    //         if (node && node.type !== "part") delete node.properties[delkeys];
    //     }))
    // }


    // function on_grab(
    //     event: React.PointerEvent<HTMLButtonElement>,
    //     edge: Edge,
    //     at_after: boolean
    // ) {
    //     function get_axis(ev: PointerEvent) {
    //         return edge.parent.direction === "row" ? ev.clientX : ev.clientY;
    //     }

    //     const profile = create_resize_profile(get_axis(event.nativeEvent), edge, at_after);
    //     if (!profile) return;

    //     const on_move = (ev: PointerEvent) => {
    //         const new_a = calc_new_a_portion(get_axis(ev), profile);
    //         master_set((old) => resize_pair(old, profile.a_id, profile.b_id, new_a));
    //     };

    //     function on_release() {
    //         window.removeEventListener("pointermove", on_move);
    //         window.removeEventListener("pointerup", on_release);
    //     }

    //     window.addEventListener("pointermove", on_move);
    //     window.addEventListener("pointerup", on_release);
    // }


    // function LunchboxExtraComponents(node: Node) {
    //     return (<>
    //         <CompartmentEditControls
    //             root={master_val}
    //             node={node}

    //             on_split={(dir, at_after) => {
    //                 master_set((old) => (
    //                     split_node(
    //                         old,
    //                         node.id,
    //                         dir,
    //                         at_after,
    //                         create_editable_part
    //                     )
    //                 ))
    //             }}

    //             on_delete={() => (
    //                 master_set((old) => merge_nodes(old, node.id))
    //             )}

    //             on_grab={on_grab}
    //             allow_compartment_edit={true}
    //             on_override={(override) => {
    //                 const owner = find_parent(master_val, node.id);
    //                 if (owner) apply_props_ov(owner.id, override);
    //             }}
    //         />

    //         {node.type === "part" && (
    //             <PartEditControls
    //                 content={node.content}
    //                 on_change={(content) => set_content(node.id, content)}
    //             />)}
    //     </>)
    // }

    const anchoring = find_anchoring(master_val);
    const spans = Object.fromEntries(
        Object.entries(anchoring).map(
            ([id, val]) => [id, find_span(master_val, val)]
        )
    );
    
    // function on_create(idx: number, dir: Direction, forward: boolean) {
    //     const pair = (a: Node, b: Node) => forward ? [a, b] : [b, a];
    //     const collen = (master_val.children[0] as Compartment).children.length;
        
    //     const insert = (comp: Compartment, factory: () => Node) => {
    //         const s = dir === "row" ? "size_h" : "size_w";
    //         const share = 1 / (comp.children.length + 1);
    //         const remnants = 1 - share;
            
    //         comp.children.forEach((child) => {
    //             child[s] *= remnants;
    //         })

    //         comp.children.splice(idx, 1, ...pair(
    //             comp.children[idx],
    //             {...factory(), [s]: 100 * share}
    //         ));
    //     }

    //     master_set((old) => produce(old, (draft) => {
    //         if (dir === "column") {
    //             draft.children.map((c) => {
    //                 const child = c as Compartment;
    //                 insert(child, create_editable_part);
    //             })
            
    //         } else {
    //             insert(draft, () => n_child(collen))
    //         }
    //     }))
    // }

    // function on_delete(idx: number, dir: Direction) {
    //     const deletor = (comp: Compartment, sel: "size_h"|"size_w") => {
    //         const shares = 100 / (100 - comp.children[idx][sel]);

    //         comp.children.splice(idx, 1);
    //         comp.children.forEach((child) => {
    //             child[sel] *= shares
    //         });
    //     }

    //     master_set((old) => produce(old, (draft) => {
    //         if (dir === "row") {
    //             deletor(draft, "size_h");

    //         } else {
    //             const children = draft.children as Compartment[];

    //             children.forEach((child) => {
    //                 deletor(child, "size_w");
    //             })
    //         }
    //     }) )
    // }

    type PEvent = React.PointerEvent<HTMLButtonElement>;
    function on_grab(event: PEvent, edge: Edge, forward: boolean) {
        const get_axis = (ev: PointerEvent) => {
            return edge.parent.direction === "row" ? ev.clientX : ev.clientY;
        }

        const profile = create_resize_profile(get_axis(event.nativeEvent), edge, forward);
        if (!profile) return;

        const on_move = (ev: PointerEvent) => {
            const new_a = calc_new_a_portion(get_axis(ev), profile);

            master_set((old) => resize_pair(
                old,
                profile.a_id,
                profile.b_id,
                new_a
            ))
        }

        const on_release = () => {
            window.removeEventListener("pointermove", on_move);
            window.removeEventListener("pointerup", on_release);
        }

        window.addEventListener("pointermove", on_move);
        window.addEventListener("pointerup", on_release);
    }


    function LunchboxExtraComponents(node: Node) {
        return (<BranchCompartmentEditControls root={master_val} node={node} on_grab={on_grab} />)
    }

    return (
        <div>
            <div className="page">
                <div className="apptitle">
                    <div style={{fontWeight: "normal"}}>Oh, Hello there!</div>
                    <div style={{fontSize: "4rem", fontWeight: "normal"}}>
                        Want to create your {" "}
                        <span style={{fontSize: "5rem", fontFamily:"'Sour Gummy', 'sans-serif'"} as CSSProperties}>Lunchbox?</span>
                    </div>

                    <div style={{fontWeight: "normal", display: "flex", flexDirection: "column", alignItems: "center"}}>
                        <p>
                            A 'blog'-making website inspired by lunchboxes and a literal 'bento box'.
                        </p>
                        <div>
                            It's still heavily WIP. But hey, you can <a href="#try-lunchbox">try</a>.
                        </div>
                    </div>
                </div>
            </div>

            <div className={"page"} id="try-lunchbox">
                <div className="lunchbox"> {/* idk why, but I cannot put .lunchbox in UniversalView */}
                    <UniversalView
                        className={EDIT_WRAP_CLASS}
                        node={mockmaster}
                        spans={spans}

                        extra_components={LunchboxExtraComponents}
                    />

                    {/* <MasterCompartmentEditControls root={master_val} on_create={on_create} on_delete={on_delete} /> */}
                </div>
            </div>
        </div>
    )
}