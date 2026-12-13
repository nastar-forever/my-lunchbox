import { ALIGNS, FONTS, JUSTIFY, type Compartment, type Node, type PartContent } from "./components";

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
        } as React.CSSProperties,
        
        "data-id": node.id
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


type ExtraComponents = {
    extra_components?: (node: Node) => React.ReactNode
};


const JUSTIFY_MAP = [
    "flex-start", "center", "flex-end",

]

export function PartContentView({content}: {content: PartContent}) {
    switch (content.type) {
        case "empty":
            return null;
        
        case "text":
            return (
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: JUSTIFY_MAP[content.justify],
                    padding: content.padding + "rem",
                    paddingTop: content.padding + "rem",
                    paddingBottom: content.padding + "rem",
                    boxSizing: "border-box",
                    width: "100%",
                    height: "100%"
                }}>
                    <span style={{
                        width: "100%",
                        fontSize: content.font_size,
                        fontWeight: content.bold ? "bold" : "normal",
                        fontStyle: content.italic ? "italic" : "normal",
                        fontFamily: FONTS[content.font],
                        textAlign: ALIGNS[content.align],
                        translate: "0 calc(var(--lunchbox-depth) / 2)"
                    }}>{content.text}</span>
                </div>
            )
        
        case "image":
            return content.src ? (
                <div className="image-wrapper" style={{
                    display:"flex",
                    flexDirection:"column",
                    justifyContent: JUSTIFY_MAP[content.justify],
                    alignItems: JUSTIFY_MAP[content.align]
                }}>
                    <img src={content.src} alt="" style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        scale: content.scale
                    }} />
                </div>
            ) : null
    }
}


export function PartView({node, className, extra_components}: Props & ExtraComponents) {
    if (node.type !== "part") return null;
    const classes = className ? [...C_PART, className] : C_PART;

    return (
        <div {...extract_props(node, classes, size_vars(node))}>
            {<PartContentView content={node.content} />}
            {extra_components?.(node)}
        </div>
    );
}

export function UniversalView({node, extra_components, className}: Props & ExtraComponents) {
    return node.type === "part" ? (
        <PartView className={className} node={node} extra_components={extra_components} />
    ) : (
        <CompartmentsView className={className} node={node} extra_components={extra_components} />
    )
}


export function CompartmentsView({node, className, extra_components}: Props & ExtraComponents & {node: Compartment}) {
    const ext_classes = className ? className.split(" ") : [""];

    return (
        <div {
            ...extract_props(
                node, 
                [...C_COMPARTMENT, node.direction, node.type, ...ext_classes],
                size_vars(node)
            )
        }>

            {node.children.map((child) => (
                <UniversalView className={className} key={child.id} node={child} extra_components={extra_components} />
            ))}
            
            {/* {node.type === "branch" && node.children.length === 0 && extra_components?.(node)} */}
        </div>
    )
}