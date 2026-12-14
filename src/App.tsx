import { useState, type CSSProperties } from "react";
import { type Edge } from "./components/typed/finder";
import UniversalView from "./components/UniversalView";
import { PartEditControls } from "./components/part/PartEditControls";
import { create_editable_part, type PartContent } from "./components/typed/part";
import CompartmentEditControls from "./components/compartment/CompartmentEditControls";
import { type Node, create_compartment, type Compartment } from "./components/typed/compartment";
import { resize_pair, merge_nodes, split_node, map_node } from "./components/typed/manipulators";
import { EDIT_WRAP_CLASS, create_resize_profile, calc_new_a_portion } from "./components/compartment/helpers";

import "./App.css";
import "./index.css";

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
    
    function set_content(id: string, content: PartContent) {
        master_set((old) => map_node(
            old, id, (n) => (
                n.type === "part" ? {...n, content} : n
            )
        ) as Compartment);
    }


    function on_grab(
        event: React.PointerEvent<HTMLButtonElement>,
        edge: Edge,
        at_after: boolean
    ) {
        function get_axis(ev: PointerEvent) {
            return edge.parent.direction === "row" ? ev.clientX : ev.clientY;
        }

        const profile = create_resize_profile(get_axis(event.nativeEvent), edge, at_after);
        if (!profile) return;

        const on_move = (ev: PointerEvent) => {
            const new_a = calc_new_a_portion(get_axis(ev), profile);
            master_set((old) => resize_pair(old, profile.a_id, profile.b_id, new_a));
        };

        function on_release() {
            window.removeEventListener("pointermove", on_move);
            window.removeEventListener("pointerup", on_release);
        }

        window.addEventListener("pointermove", on_move);
        window.addEventListener("pointerup", on_release);
    }

    function LunchboxExtraComponents(node: Node) {
        return (<>
            <CompartmentEditControls
                root={master_val}
                node={node}

                on_split={(dir, at_after) => {
                    master_set((old) => (
                        split_node(
                            old,
                            node.id,
                            dir,
                            at_after,
                            create_editable_part
                        )
                    ))
                }}

                on_delete={() => (
                    master_set((old) => merge_nodes(old, node.id))
                )}

                on_grab={on_grab}
            />

            {node.type === "part" && (
                <PartEditControls
                    content={node.content}
                    on_change={(content) => set_content(node.id, content)}
                />)}
        </>)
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

            <div className="page" id="try-lunchbox">
                <div className="lunchbox"> {/* idk why, but I cannot put .lunchbox in UniversalView */}
                    <UniversalView
                        className={EDIT_WRAP_CLASS}
                        node={master_val}

                        extra_components={LunchboxExtraComponents}
                    />
                </div>
            </div>
        </div>
    )
}