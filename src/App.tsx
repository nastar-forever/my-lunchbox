import React, { useEffect, useState, type CSSProperties } from "react";
import UniversalView from "./components/UniversalView";
import { find_anchoring, type Direction, type Edge, find_span, find_group_edges, find_linked_edges, find_group_neighbours, find_address, find_anchoring_nodes, find_node } from "./components/typed/finder";
import { create_editable_part, type Part, type PartContent } from "./components/typed/part";
import type { CompartmentOverrides } from "./components/typed/properties";
import { type Compartment, type Node, create_compartment } from "./components/typed/compartment";
import { calc_shared_new_a_portions, create_resize_profile, EDIT_WRAP_CLASS, type ResizeProfile } from "./components/compartment/helpers";
import MasterEditControls from "./components/compartment/MasterEditControls";

import "./App.css";
import "./index.css";
import MasterCompartmentEditControls from "./components/compartment/MasterCompartmentEditControls";
import BranchCompartmentEditControls from "./components/compartment/BranchCompartmentEditControls";
import { align_span, delete_line, resize_tracks } from "./components/typed/manipulators";
import { produce } from "immer";
import { find_highlights, shift_anchoring, type LineHoverProfile } from "./components/part/helpers";
import { MAX_COLUMN, MAX_ROW, Schema_StrictMaster, type StrictMaster } from "./components/typed/strictschema";
import { useParams, Link, useLocation } from "react-router";
import { ERROR_BAD_RESPONSE, fetch_lunchbox, TIMEOUT_MS, upload_lunchbox } from "./api";
import ShareDialogue, { type ShareDialogueReport } from "./components/interface/ShareDialogue";
import SaveDialogue from "./components/interface/SaveDialogue";
import LoadDialogue from "./components/interface/LoadDialogue";
import { use_fit_scale } from "./helpers";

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

const BOTTOM_EDGE = 50;
const BOTTOM_SPEED = 20;
const TOP_EDGE = 40;
const TOP_SPEED = 8;


// const textcontent = (t: string) => ({ ...PART_DEFAULT_SETTINGS.text, text: t });
// const parta = create_part(30, 100, textcontent("A"));
// const partb = create_part(30, 100, textcontent("B"));
// const partc = create_part(30, 100, textcontent("C"));
// const partd = create_part(30, 100, textcontent("D"));
// const new_partref = (anchor_id: string, w: number) => create_part(
//     w, 100, {
//         type: "reference",
//         anchor_id
//     }
// )

// const mockmaster = create_compartment(
//     70, 50,
//     "column",
//     [
//         create_compartment(100, 50, "row", [
//             parta,
//             new_partref(parta.id, 40),
//             partb,
//         ]),
//         create_compartment(100, 50, "row", [
//             new_partref(parta.id, 30),
//             new_partref(parta.id, 40),
//             partc,
//         ]),
//     ],
//     [],
//     "master"
// )



export default {
    LandingPage () {
        return (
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
                            It's still heavily WIP. But hey, you can try!
                        </div>

                        <Link id="try-lunchbox" to="/editor">Create your own lunchbox! &gt;</Link>
                    </div>
                </div>
            </div>
        )
    },

    Editor () {
        const passed = Schema_StrictMaster.safeParse(useLocation().state);

        const [master_val, master_set] = useState(passed.data ?? master);
        const [active_didx, set_active_didx] = useState(0); // dialogue index. 0 = means nothing;
        const [hover, set_hover] = useState<LineHoverProfile|null>(null);
        
        const [anchoring, set_anchoring] = useState(() => find_anchoring(master_val));
        const highlights = find_highlights(master_val, anchoring, hover);

        const spans = Object.fromEntries(
            Object.entries(anchoring).map(
                ([id, val]) => [id, find_span(master_val, val)]
            )
        );


        async function on_share(lbname: string, title: string, author: string): Promise<ShareDialogueReport> {
            let res: boolean;

            try {
                if (!Schema_StrictMaster.validate(master_val)) {
                    return {
                        success: false,
                        message: "Somehow, your lunchbox is corrupted and cannot be verified"
                    }
                }

                res = await upload_lunchbox(
                    lbname,
                    master_val as StrictMaster,
                    title,
                    author,
                    AbortSignal.timeout(TIMEOUT_MS)
                );

            } catch (err) {
                if (err instanceof Error && ["AbortError", "TimeoutError"].includes(err.name)) {
                    return {
                        success: false,
                        message: "Request timeout or aborted."
                    };
                }

                console.error(err);

                return {
                    success: false,
                    message: "Encountered unknown error."
                }
            }

            const url = `${window.location.origin}${import.meta.env.BASE_URL}see/${lbname}`

            return {
                success: res,
                message: res
                ? <p>Successfully uploaded your lunchbox! Your lunchbox is now live at <a href={url}>{url}</a></p>
                : "Lunchbox rejected"
            }
        }

        // const [master_val, master_set] = useState(mockmaster);
        
        function set_content(id: string, content: PartContent) {
            master_set((old) => produce(old, (draft) => {
                const node = find_node(draft, id);
                if (node && node.type === "part") node.content = content;
            }));
        }

        function apply_props_ov(id: string, overrides: CompartmentOverrides) {
            master_set((old) => produce(old, (draft) => {
                const node = find_node(draft, id);
                if (node) Object.assign(node.properties, overrides);
            }));
        }

        function copy_props_ov(from_id: string, to_id: string) {
            master_set((old) => produce(old, (draft) => {
                const from = find_node(draft, from_id);
                const to = find_node(draft, to_id);


                if (!from || !to) return;
                to.properties = {...from.properties};
            }))
        }


        function can_create(dir: Direction) {
            return dir === "row"
            ? master_val.children.length < MAX_ROW
            : (master_val.children[0] as Compartment).children.length < MAX_COLUMN;
        }
        
        function on_create(idx: number, dir: Direction, forward: boolean) {
            const pair = (a: Node, b: Node) => forward ? [a, b] : [b, a];
            const collen = (master_val.children[0] as Compartment).children.length;

            const address = forward ? idx + 1 : idx;
            const new_anchors = shift_anchoring(anchoring, dir, address);

            const insert = (comp: Compartment, factory: () => Node) => {
                const s = dir === "row" ? "size_h" : "size_w";
                const share = 1 / (comp.children.length + 1);
                const remnants = 1 - share;

                comp.children.forEach((child) => { child[s] *= remnants; });
                comp.children.splice(idx, 1, ...pair(
                    comp.children[idx],
                    { ...factory(), [s]: 100 * share }
                ));
            };


            set_anchoring(new_anchors);
            master_set((old) => produce(old, (draft) => {
                if (dir === "column") {
                    (draft.children as Compartment[]).forEach((row) => insert(row, create_editable_part));
                } else {
                    const template = draft.children[idx] as Compartment;
                    
                    insert(draft, () => {
                        const row = n_child(collen);

                        row.children.forEach((part, i) => {
                            part.size_w = template.children[i].size_w;
                        });
                        return row;
                    })
                }


                for (const [id, span] of Object.entries(new_anchors)) {
                    const prev = anchoring[id];

                    if (span.x_cols === prev.x_cols && span.y_rows === prev.y_rows) continue;
                    const content_ref = { type: "reference", anchor_id: id } as const;

                    if (dir === "row") {
                        const row = draft.children[address] as Compartment;
                        row.children.slice(span.x_addr, span.x_addr + span.x_cols).forEach((part) => {
                            (part as Part).content = content_ref;
                        });

                    } else {
                        (draft.children as Compartment[]).slice(span.y_addr, span.y_addr + span.y_rows).forEach((row) => {
                            (row.children[address] as Part).content = content_ref;
                        });
                    }
                }
            }));
        }


        function on_delete(idx: number, dir: Direction) {
            const [new_master, new_anchors] = delete_line(master_val, anchoring, dir, idx);
            let result = new_master;

            for (const span of Object.values(new_anchors)) {
                const others = Object.values(new_anchors).filter((s) => s !== span);
                const aligned = align_span(result, others, span, span.y_addr);

                if (!aligned) return;
                result = aligned;
            }

            master_set(result);
            set_anchoring(new_anchors);
        }

        function on_content_delete(id: string) {
            master_set((old) => produce(old, (draft) => {
                const node = find_node(draft, id);
                if (!node || node.type !== "part") return;

                node.content = {
                    type: "empty"
                };
            }))
        }


        type PEvent = React.PointerEvent<HTMLButtonElement>;
        
        function on_master_grab(event: PEvent) {
            const px_per_rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
            const page = event.currentTarget.closest<HTMLElement>(".page")!;
            page.style.minHeight = `${page.offsetHeight}px`;

            const graby = event.clientY;
            const starty = graby + window.scrollY;
            const startrem = master_val.size_h;
            let clienty = graby;
            let frame = 0;


            const tick = () => {
                page.style.minHeight = `${page.offsetHeight}px`;
                
                const below = clienty - (window.innerHeight - BOTTOM_EDGE);
                const above = TOP_EDGE - clienty;

                if (below > 0 && clienty > graby) {
                    window.scrollBy(0, Math.min(below / BOTTOM_EDGE, 1) * BOTTOM_SPEED);

                } else if (above > 0 && clienty < graby) {
                    window.scrollBy(0, -Math.min(above / TOP_EDGE, 1) * TOP_SPEED)
                }

                const size_h = Math.max(0, startrem + (clienty + window.scrollY - starty) / px_per_rem);
                master_set((old) => old.size_h === size_h ? old : {...old, size_h});
                frame = requestAnimationFrame(tick);
            };


            const on_move = (ev: PointerEvent) => {
                clienty = ev.clientY; 
            };

            const on_release = () => {
                cancelAnimationFrame(frame);
                page.style.minHeight = "";

                window.removeEventListener("pointermove", on_move);
                window.removeEventListener("pointerup", on_release);
                window.removeEventListener("pointercancel", on_release);
            };


            window.addEventListener("pointermove", on_move);
            window.addEventListener("pointerup", on_release);
            window.addEventListener("pointercancel", on_release);

            frame = requestAnimationFrame(tick);
        }


        function on_grab(event: PEvent, edge: Edge, owner: Compartment, forward: boolean) {
            const dir = edge.parent.direction;
            const get_axis = (ev: PointerEvent) => {
                return dir === "row" ? ev.clientX : ev.clientY;
            }

            const span = anchoring[owner.id];
            const seed = span ? find_group_edges(master_val, span, dir, forward)[0] : edge;
            if (!seed) return;


            const edges = find_linked_edges(master_val, Object.values(anchoring), seed);
            const axis = get_axis(event.nativeEvent);


            const group_of = (edge: Edge): Node[] => {
                if (!span) return [];
                const rows = (master_val.children as Compartment[]).slice(span.y_addr, span.y_addr + span.y_rows);
                if (dir === "column") return rows;
                return rows.some((row) => row.id === edge.parent.id)
                    ? edge.parent.children.slice(span.x_addr, span.x_addr + span.x_cols)
                    : [];
            };

            const profiles = edges.map((edge) => create_resize_profile(axis, edge, group_of(edge), forward))

            if (profiles.length === 0 || profiles.some((prof) => prof === null)) return;
            const real_profiles = profiles as ResizeProfile[];


            const on_move = (ev: PointerEvent) => {
                const new_as = calc_shared_new_a_portions(get_axis(ev), real_profiles);

                master_set((old) => real_profiles.reduce(
                    (acc, prof, idx) => resize_tracks(acc, prof.a_ids, prof.b_ids, new_as[idx]),
                    old
                ));
            };


            const on_release = () => {
                window.removeEventListener("pointermove", on_move);
                window.removeEventListener("pointerup", on_release);
            };

            window.addEventListener("pointermove", on_move);
            window.addEventListener("pointerup", on_release);
        }


        function on_merge(id: string, dir: Direction, forward: boolean) {
            const s_size = dir === "row" ? "x_cols" : "y_rows";
            const s_addr = dir === "row" ? "x_addr" : "y_addr";

            const address = find_address(master_val, id);
            if (!address) return;

            const span = anchoring[id] ?? {
                ...address,
                x_cols: 1,
                y_rows: 1,
            };

            const nodes = find_group_neighbours(master_val, span, dir, forward);

            // In the case of virgin part
            if (!(id in anchoring)) {
                const target = nodes[0];
                const anchor_id =
                    target.content.type === "reference"
                    ? target.content.anchor_id
                    : (
                        target.id in anchoring
                        ? target.id
                        : null
                    );

                if (anchor_id) return on_merge(anchor_id, dir, !forward);
            }

            if (nodes.some(
                (node) => node.content.type === "reference" || node.id in anchoring
            )) return;

            const tempspan = {...span};
            tempspan[s_size] += 1;
            if (!forward) tempspan[s_addr] -= 1;

            const aligned = align_span(
                master_val,
                Object.values(anchoring),
                tempspan,
                address.y_addr
            );
            if (!aligned) return;

            set_anchoring({...anchoring, [id]: tempspan});
            master_set(() => produce(aligned, (draft) => {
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

            master_set((old) => produce(old, (draft) => {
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
            return (
            <>
            {highlights[node.id] && <div className={"highlight " + highlights[node.id]}></div>}

            <BranchCompartmentEditControls
                root={master_val} node={node} spans={anchoring} on_merge={on_merge} on_unmerge={on_unmerge}
                on_grab={(event, edge, forward) => on_grab(event, edge, node as Compartment, forward)}
                on_change={set_content}
                on_content_delete={on_content_delete}

                allow_compartment_edit={true}
                on_override={(override) => apply_props_ov(node.id, override)}
                on_copy={(from) => copy_props_ov(from, node.id)}
            />
            </>)
        }

        return (
            <div>
                <div className="master sideinterface">
                    <button className="act-bttn act-sidepanel std-int-bttn"></button>

                    <div className="sideinterface">
                        <button className="act-share std-int-bttn act-bttn" onClick={() => set_active_didx(1)}></button>
                        <button className="act-load std-int-bttn act-bttn" onClick={() => set_active_didx(3)}></button>
                        <button className="act-save std-int-bttn act-bttn" onClick={() => set_active_didx(2)}></button>
                    </div>
                </div>

                <div className="page editor">
                    <div className="lunchbox"> {/* idk why, but I cannot put .lunchbox in UniversalView */}
                        <div className="master-edit">
                            <MasterEditControls
                                root={master_val}
                                on_override={(override) => apply_props_ov(master_val.id, override)}
                            />
                        </div>                    

                        <UniversalView
                            className={EDIT_WRAP_CLASS}
                            node={master_val}
                            spans={spans}

                            extra_components={LunchboxExtraComponents}
                        />

                        <MasterCompartmentEditControls
                            root={master_val}
                            can_create={can_create}
                            on_create={on_create}
                            on_delete={on_delete}
                            on_hover={set_hover}

                            on_grab={on_master_grab}
                            on_size_reset={() => master_set({...master_val, size_h: 50})}
                        />

                        {[
                            null,
                            <ShareDialogue on_success={on_share} on_close={() => set_active_didx(0)} />,
                            <SaveDialogue on_close={() => set_active_didx(0)} master={master_val as StrictMaster} />,
                            <LoadDialogue on_close={() => set_active_didx(0)} on_set={(master) => {
                                master_set(master);
                                set_anchoring(find_anchoring(master))
                            }} />
                        ][active_didx]}
                    </div>
                </div>
            </div>
        )
    },

    Viewer () {
        const scale = use_fit_scale(74); // 70 + breathing room
        const {name} = useParams<{name: string}>();
        const [lunchbox, set_lunchbox] = useState<StrictMaster|null>(null);
        const [author, set_author] = useState<string|null>(null);
        const [title, set_title] = useState<string|null>(null);
        const [error, set_error] = useState("");

        useEffect(() => {
            const controller = new AbortController();
            set_lunchbox(null);
            set_error("");

            fetch_lunchbox(encodeURIComponent(name!), AbortSignal.timeout(TIMEOUT_MS))
            .then((res) => {
                if (!res.success) {
                    throw new Error(
                        res.code === 404 ? "Lunchbox not found"
                        : res.code === ERROR_BAD_RESPONSE
                            ? "Lunchbox corrupted"
                            : "Server error"
                    )
                }

                return res.data;
            })
            .then((data) => {
                console.log(data);
                set_lunchbox(data.master);
                set_author(data.author);
                set_title(data.title);
            })
            .catch((err: Error) => {
                if (err.name !== "AbortError") set_error(err.message);
            })
            // fetch(`${import.meta.env.VITE_API_URL}/lunchbox/${encodeURIComponent(name!)}`, {
            //     signal: controller.signal
            // })
            // .then((res) => {
            //     if (!res.ok) throw new Error(
            //         res.status === 404 ? "User not found" : "Server error"
            //     );
            //     return res.json() as Promise<StrictMaster>
            // })
            // .catch((err: Error) => {
            //     if (err.name !== "AbortError") set_error(err.message)
            // });

            return () => controller.abort();
        }, [name]);

        if (error) return <p>{error}</p>;
        if (!lunchbox) return<p>Loading...</p>

        return (
        <div style={{maxWidth: "100vw", margin: "10rem", marginTop: "50vh", display: "flex", flexDirection: "column", gap: "5rem"}}>
            <div id="tauthor" style={{translate: "0 -50%", display: "flex", flexDirection: "column", gap: "0.5rem", alignSelf: "center", alignItems: "center"}}>
                <div style={{textAlign: "center", fontSize: "5rem", fontWeight: "bold", fontFamily: "'Sour Gummy', 'sans-serif'"}}>{title}</div>
                <div style={{fontSize: "2rem", fontWeight: "lighter", color: "gray"}}>by {author}</div>

                <div style={{display: "flex", flexDirection: "row", gap: "2rem", alignSelf: "center", marginTop: "3rem"}}>
                    <Link to="/editor" state={lunchbox}>Remix this lunchbox</Link>
                    <Link to="/editor">Create your own lunchbox</Link>
                </div>
            </div>

            <div className="page" style={{alignItems: "center"}}>
                <div style={{zoom: scale, width: "max-content"}}>
                    <UniversalView
                        node={lunchbox}
                    />
                </div>
            </div>
        </div>)
    }
}