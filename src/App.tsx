import { useState } from "react";
import { create_compartment, map_node, merge_nodes, resize_pair, split_node, type Compartment, type Edge, type PartContent } from "./components/components";
import { UniversalView } from "./components/Compartments";
import { create_editable_part, EDIT_WRAP_CLASS, PartEditControls } from "./components/EditablePart";
import { calc_new_a_portion, CompartmentEditControls, create_resize_profile } from "./components/EditableCompartment";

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


    return (
        <>
            <UniversalView
                className={EDIT_WRAP_CLASS}
                node={master_val}

                extra_components={(node) => (
                    <div>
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
                            />
                        )}
                    </div>
                )} />
        </>
    )
}