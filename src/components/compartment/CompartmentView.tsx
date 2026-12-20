import { extract_props, C_COMPARTMENT, size_vars } from "../part/helpers";
import type { Compartment, Node } from "../typed/compartment";
import UniversalView from "../UniversalView";

import "../../index.css";
import "../css/compartment.css";
import type { SpanStyle } from "../typed/finder";
import type { CSSProperties } from "react";
import { overrides_to_vars, WRAP_VARS } from "./helpers";

interface Props {
    spans?: Record<string, SpanStyle>,
    node: Compartment,
    extra_components?: (node: Node) => React.ReactNode,
    className?: string
    compawrap_styles?: CSSProperties;
}

export default function CompartmentView({ compawrap_styles, spans, node, className, extra_components}: Props) {
    const ext_classes = className ? className.split(" ") : [""];
    const wrap_vars = Object.fromEntries(
        Object.entries(overrides_to_vars(node))
            .filter(([key]) => WRAP_VARS.includes(key))
            .map(([key, val]) => [`--${key}`, val])
    );

    return (
        <div
            className="compawrap"
            style={{
                ...compawrap_styles,
                ...wrap_vars,
                ...size_vars(node)
            }}
        >

            <div {...extract_props(
                node,
                [...C_COMPARTMENT, node.direction, node.type, ...ext_classes]
            )}>
                {node.children.map((child) => (
                    <UniversalView compawrap_styles={compawrap_styles} spans={spans} className={className} key={child.id} node={child} extra_components={extra_components} />
                ))}
            </div>
        </div>
    )
}