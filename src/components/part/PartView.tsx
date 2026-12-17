import PartContentView from "./PartContentView";
import { type Node } from "../typed/compartment";
import { extract_props, C_PART, size_vars } from "./helpers";

import "../../index.css";
import "../css/part.css";
import type { SpanStyle } from "../typed/finder";
import type { CSSProperties } from "react";

type Props = {
    node: Node,
    className?: string,
    extra_components?: (node: Node) => React.ReactNode,
    span?: SpanStyle
};

export default function PartView({ span, node, className, extra_components}: Props) {
    if (node.type !== "part") return null;
    const classes = className ? [...C_PART, className] : C_PART;

    if (node.content.type === "reference") classes.push("hidden");
    if (span) classes.push("anchor");

    return (
        <div {...extract_props(
            node,
            classes,
            span ? span as CSSProperties : size_vars(node)
        )}>
            <PartContentView content={node.content} />
            {extra_components?.(node)}
        </div>
    );
}