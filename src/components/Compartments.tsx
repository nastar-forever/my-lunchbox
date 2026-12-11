import type { Compartment, Node } from "./components";

import "../index.css";
import "./css/Compartments.css";
import type React from "react";

const C_COMPARTMENT = ["compartment"]; // c = classes
const C_PART = ["part"]


type Props = {
    node: Node,
    className?: string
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
    return <CompartmentsView node={node} />
}

export function ColumnCompartments({node}: Props) {
    if (node.type === "part") return null;
    return <CompartmentsView node={node} />
}

export function PartView({node}: Props) {
    if (node.type !== "part") return null;

    return (
        <div {...extract_props(node, C_PART, size_vars(node))}>
            {node.content}
        </div>
    );
}


type ExtraComponents = (node: Compartment) => React.ReactNode;

export function UniversalView({node, extra_components, className}: {className?: string, node: Node, extra_components?: ExtraComponents}) {
    return node.type === "part" ? (
        <PartView className={className} node={node} />
    ) : (
        <CompartmentsView className={className} node={node} extra_components={extra_components} />
    )
}


export function CompartmentsView({node, className, extra_components}: {className?: string, node: Compartment, extra_components?: ExtraComponents}) {
    return (
        <div {...extract_props(node, [...C_COMPARTMENT, node.direction, node.type, ...(className ? className.split(" ") : [""])], size_vars(node))}>
            {node.children.map((child) => (
                <UniversalView className={className} key={child.id} node={child} extra_components={extra_components} />
            ))}
            
            {node.type === "branch" && node.children.length === 0 && extra_components?.(node)}
        </div>
    )
}