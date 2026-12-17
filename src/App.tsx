import { useState, type CSSProperties } from "react";
import UniversalView from "./components/UniversalView";
import { type Direction, type Edge, find_node, find_parent } from "./components/typed/finder";
import { PartEditControls } from "./components/part/PartEditControls";
import { create_editable_part, type PartContent } from "./components/typed/part";
import CompartmentEditControls from "./components/compartment/CompartmentEditControls";
import { resize_pair, merge_nodes, split_node } from "./components/typed/manipulators";
import { type Node, create_compartment, type CompartmentOverrides, type Compartment } from "./components/typed/compartment";
import { EDIT_WRAP_CLASS, create_resize_profile, calc_new_a_portion } from "./components/compartment/helpers";

import "./App.css";
import "./index.css";
import { produce } from "immer";
import MasterCompartmentEditControls from "./components/compartment/MasterCompartmentEditControls";

const n_child = () => create_compartment(
    100, 100,
    "row",
    [create_editable_part()]
)

const master = create_compartment(
    70, 50,
    "column",
    [n_child()],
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

    const dim = {
        row: 1,
        column: 1
    }

    function on_create(idx: number, dir: Direction, forward: boolean) {
        const pair = (a: Node, b: Node[]) => forward ? [a, ...b] : [...b, a];
        const factory = (): Node[] => Array.from({length: dim[dir]}, () => n_child())
        const insert = (draft: Compartment) => draft.children.splice(
            idx, 1,
            ...pair(
                draft.children[idx],
                factory()
            )
        );

        master_set((old) => produce(old, (draft) => {

            if (dir === "column") {
                insert(draft);
                dim.row += 1;
            
            } else {
                draft.children.map((child) => {
                    insert(child as Compartment);
                })
                dim.column += 1;
            }
        }))
    }


    function LunchboxExtraComponents(node: Node) {
        console.log(node.type);

        return (
            node.type === "master" ?
                <MasterCompartmentEditControls root={master_val} />
            : <>Umm, not a master</>
        )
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
                        node={master_val}

                        extra_components={LunchboxExtraComponents}
                    />

                    <MasterCompartmentEditControls root={master_val} on_create={on_create} />
                </div>
            </div>
        </div>
    )
}