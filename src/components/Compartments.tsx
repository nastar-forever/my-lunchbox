import type { Node } from "./components";

import "./css/Compartments.css";
import "../../index.css";

type Props = {
    node: Node
};

function extract_props(node: Node, extra_classes: string[] = []) {
    return {
        className: node.classes.concat(extra_classes).join(" "),
        style: Object.fromEntries(
            Object.entries(node.vars).map(([key, val]) => [`--${key}`, val])
        ) as React.CSSProperties
    };
}

export function RowCompartments({node}: Props) {
    return (
        <div {...extract_props(node)}></div>
    )
}

export function ColumnCompartments({node}: Props) {
    return (
        <div {...extract_props(node)}></div>
    )
}

export function PartView({node}: Props) {
    return (
        <div {...extract_props(node)}></div>
    )
}

export function UniversalViw({node}: Props) {
    return node.type === "part" ? <PartView node={node} /> : (
        node.direction === "column" ? <ColumnCompartments node={node} />
        : <RowCompartments node={node} />
    )
}