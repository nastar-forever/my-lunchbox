interface BaseCompartment {
    readonly id: string;
    size_w: number;
    size_h: number;
    children: Compartment[];
    direction: "row"|"column";
}

export interface MasterCompartment extends BaseCompartment {
    readonly type: "master";
    parent: null;
}

export interface ChildCompartment extends BaseCompartment {
    readonly type: "child";
    parent: Compartment;
}

export type Compartment = MasterCompartment | ChildCompartment;

export function create_children_compartment(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    parent: Compartment,
    children: Compartment[] = [],
    id?: string
): ChildCompartment {
    if (id === undefined) {
        id = crypto.randomUUID();
    }

    return {
        type: "child", size_w, size_h, parent, children, id, direction
    }
}

export function create_master_compartment(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    children: Compartment[] = [],
    id?: string
): MasterCompartment {
    if (id === undefined) {
        id = crypto.randomUUID();
    }

    return {
        type: "master", parent: null, size_w, size_h, children, id, direction
    }
}

export function create_compartment(
    size_w: number,
    size_h: number,
    direction: "row"|"column",
    parent?: Compartment,
    children: Compartment[] = [],
    id?: string
): MasterCompartment|ChildCompartment {
    if (id === undefined) {
        id = crypto.randomUUID();
    }

    if (parent === undefined) {
        return create_master_compartment(
            size_w, size_h, direction, children, id
        );
    }

    return create_children_compartment(
        size_w, size_h, direction, parent, children, id
    )
}

export function update_compartment(
    node: Compartment,
    id: string,
    change: (comp: Compartment) => Compartment
): Compartment {
    if (node.id === id) return change(node);
    return {
        ...node,
        children: node.children.map((comp) => update_compartment(comp, id, change))
    }
}