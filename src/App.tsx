import React, { useState, type CSSProperties } from "react";
import UniversalView from "./components/UniversalView";
import { find_anchoring, /*type Direction,*/ type Edge, find_span, find_group_edges, find_linked_edges, type Direction, find_group_neighbours, find_address, find_anchoring_nodes, find_node } from "./components/typed/finder";
import { /*create_editable_part,*/ create_part, type Part, type PartSpan } from "./components/typed/part";
import { type Compartment, type Node, create_compartment/*, type Compartment*/ } from "./components/typed/compartment";
import { calc_shared_new_a_portions, create_resize_profile, EDIT_WRAP_CLASS, type ResizeProfile } from "./components/compartment/helpers";

import "./App.css";
import "./index.css";
// import { produce } from "immer";
// import MasterCompartmentEditControls from "./components/compartment/MasterCompartmentEditControls";
import BranchCompartmentEditControls from "./components/compartment/BranchCompartmentEditControls";
import { resize_pair } from "./components/typed/manipulators";

// const n_child = (clen = 1) => create_compartment(
//     100, 100,
//     "row",
//     Array.from({length: clen}, () => ({
//         ...create_editable_part(),
//         size_w: 100 / clen
//     }))
// )

// const master = create_compartment(
//     70, 50,
//     "column",
//     [n_child()],
//     [],
//     "master"
// )

import { PART_DEFAULT_SETTINGS } from "./components/typed/interface";
import { produce } from "immer";

const textcontent = (t: string) => ({ ...PART_DEFAULT_SETTINGS.text, text: t });
const parta = create_part(30, 100, textcontent("A"));
const partb = create_part(30, 100, textcontent("B"));
const partc = create_part(30, 100, textcontent("C"));
const partd = create_part(30, 100, textcontent("D"));
const new_partref = (anchor_id: string, w: number) => create_part(
    w, 100, {
        type: "reference",
        anchor_id
    }
)

const mockmaster = create_compartment(
    70, 50,
    "column",
    [
        create_compartment(100, 50, "row", [
            parta,
            new_partref(parta.id, 40),
            partb,
        ]),
        create_compartment(100, 50, "row", [
            new_partref(parta.id, 30),
            new_partref(parta.id, 40),
            partc,
        ]),
    ],
    [],
    "master"
)



export default function App() {
    // const [master_val, master_set] = useState(master);
    const [mock_val, mock_set] = useState(mockmaster);
    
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

    const [anchoring, set_anchoring] = useState(() => find_anchoring(mock_val));
    const spans = Object.fromEntries(
        Object.entries(anchoring).map(
            ([id, val]) => [id, find_span(mock_val, val)]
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
    function on_grab(event: PEvent, edge: Edge, owner: Compartment, forward: boolean) {
        const dir = edge.parent.direction;
        const get_axis = (ev: PointerEvent) => {
            return dir === "row" ? ev.clientX : ev.clientY;
        }

        const span = anchoring[owner.id];
        const seed =
            span
            ? find_group_edges(mock_val, span, dir, forward)[0]
            : edge;
        if (!seed) return;

        const edges = find_linked_edges(mock_val, Object.values(anchoring), seed);
        const axis = get_axis(event.nativeEvent);

        const profiles = edges.map((edge) => create_resize_profile(axis, edge, true));
        if (profiles.length === 0 || profiles.some((prof) => prof === null)) return;
        const real_profiles = profiles as ResizeProfile[]

        const on_move = (ev: PointerEvent) => {
            const new_as = calc_shared_new_a_portions(get_axis(ev), real_profiles);

            mock_set((old) => real_profiles.reduce(
                (acc, prof, idx) => resize_pair(acc, prof.a_id, prof.b_id, new_as[idx]),
                old
            ));
        }

        const on_release = () => {
            window.removeEventListener("pointermove", on_move);
            window.removeEventListener("pointerup", on_release);
        }

        window.addEventListener("pointermove", on_move);
        window.addEventListener("pointerup", on_release);
    }


    function on_merge(id: string, dir: Direction, forward: boolean) {
        const s_size = dir === "row" ? "x_cols" : "y_rows";
        const s_addr = dir === "row" ? "x_addr" : "y_addr";

        const address = find_address(mock_val, id);
        if (!address) return;

        const span = anchoring[id] ?? {
            ...address,
            x_cols: 1,
            y_rows: 1,
        };

        const nodes = find_group_neighbours(mock_val, span, dir, forward);
        if (nodes.length === 0) return;
        if (nodes.some(
            (node) => node.content.type === "reference" || node.id in anchoring
        )) return;

        const tempspan = {...span};
        tempspan[s_size] += 1;
        if (!forward) tempspan[s_addr] -= 1;

        set_anchoring({...anchoring, [id]: tempspan});
        mock_set((old) => produce(old, (draft) => {
            find_group_neighbours(draft, span, dir, forward).forEach((node) => {
                node.content = {
                    type: "reference",
                    anchor_id: id
                }
            })
        }))
    }


    function on_unmerge(id: string) {
        if (!(id in anchoring)) return;

        mock_set((old) => produce(old, (draft) => {
            const nodes = find_anchoring_nodes(draft, id, anchoring, false) as Part[]|null;
            nodes?.forEach((node) => {
                node.content = {type: "empty"};
            })
        }))

        set_anchoring((old) => produce(old, (draft) => {
            delete draft[id];
        }))
    }



    function LunchboxExtraComponents(node: Node) {
        return (<BranchCompartmentEditControls
            root={mock_val} node={node} spans={anchoring} on_merge={on_merge} on_unmerge={on_unmerge}
            on_grab={(event, edge, forward) => on_grab(event, edge, node as Compartment, forward)}
        />)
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
                        node={mock_val}
                        spans={spans}

                        extra_components={LunchboxExtraComponents}
                    />

                    {/* <MasterCompartmentEditControls root={master_val} on_create={on_create} on_delete={on_delete} /> */}
                </div>
            </div>
        </div>
    )
}