import { type Compartment, type CompartmentProperties, type Node } from "./compartment";
import { COMPARTMENT_DEFAULT_PROPS } from "./interface";

export type Direction = "column"|"row";


export interface Edge {
    parent: Compartment;
    node: Node;
    neighbour: Node;
};

export function find_edge(
    root: Compartment,
    id: string,
    dir: Direction,
    at_after: boolean
): Edge|null {
    const path = find_path(root, id) ?? [];

    for (let i = path.length - 1; i > 0; i--) {
        const parent = path[i - 1] as Compartment;
        if (parent.direction !== dir) continue;

        const idx = parent.children.indexOf(path[i]);
        const neighbour = parent.children[idx + (at_after ? 1 : -1)];
        if (neighbour) return {parent, node: path[i], neighbour: neighbour};
    }

    return null;
}


export function find_path(node: Node, id: string): Node[] | null {
    if (node.id === id) return [node];
    if (node.type === "part") return null;

    for (const child of node.children) {
        const path = find_path(child, id);
        if (path) return [node, ...path];
    }

    return null;
}


export function find_node(
    parent: Compartment,
    id: string
): Node | null {
    const path = find_path(parent, id);
    return path ? path[path.length - 1] : null;
}


export function find_parent(node: Compartment, id: string): Compartment | null {
    const in_self = node.children.find((child) => child.id === id);
    if (in_self) return node;

    for (const child of node.children) {
        if (child.type === "part") continue;
        
        const found = find_parent(child, id);
        if (found) return found;
    }

    return null;
}

export function find_actual_props(parent: Compartment, id: string): CompartmentProperties {
    return (find_path(parent, id) ?? []).reduce(
        (acc, node) => node.type === "part" ? acc : {
            ...acc,
            ...node.properties
        },

        COMPARTMENT_DEFAULT_PROPS
    )
}