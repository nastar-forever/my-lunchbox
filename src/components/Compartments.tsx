import type { Compartment, Direction, Node } from "./components";

import "./css/Compartments.css";
import "../index.css";

const C_COMPARTMENT = ["compartment"]; // c = classes
const C_PART = ["part"]


type Props = {
    node: Node
};

export function extract_props(node: Node, extra_classes: string[] = [], extra_styles: React.CSSProperties = {}) {
    return {
        className: node.classes.concat(extra_classes).join(" "),
        style: {
            ...Object.fromEntries(Object.entries(node.vars).map(([key, val]) => [`--${key}`, val])),
            ...extra_styles
        } as React.CSSProperties
    };
}

export function size_vars(node: Node): React.CSSProperties {
    return {
        "--width": node.size_w,
        "--height": node.size_h
    } as React.CSSProperties;
}


export function RowCompartments({node}: Props) {
    if (node.type === "part") return null;
    return <CompartmentsView node={node} direction="row" />
}

export function ColumnCompartments({node}: Props) {
    if (node.type === "part") return null;
    return <CompartmentsView node={node} direction="column" />
}

export function PartView({node}: Props) {
    if (node.type !== "part") return null;

    return (
        <div {...extract_props(node, C_PART, size_vars(node))}>
            {node.content}
        </div>
    );
}


export function UniversalView({node}: Props) {
    if (node.type === "part") return <PartView node={node} />;

    return (
        node.direction === "column" ?
        <ColumnCompartments node={node} /> :
        <RowCompartments node={node} />
    )
}


export function CompartmentsView({node, direction}: {
    node: Compartment,
    direction: Direction
}) {
    return (
        <div {...extract_props(node, [...C_COMPARTMENT, direction, node.type], size_vars(node))}>
            {node.children.map((child) => (
                <UniversalView key={child.id} node={child} />
            ))}
        </div>
    )
}