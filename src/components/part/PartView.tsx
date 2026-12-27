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
    const classes = [...C_PART, (className ?? "")];


    const body = (
        <>
            <div className="part-body">
                <PartContentView content={node.content} />
            </div>
            {extra_components?.(node)}
        </>
    )

    if (node.content.type === "reference") classes.push("hidden");
    if (node.content.type === "reference" || !span) return (
        <div
            {...extract_props(
                node,
                [...classes],
                size_vars(node)
            )}
            data-pick-id={node.id}
        >
            {!span ? body : null}
        </div>
    );

    return (
        <>
            <div {...extract_props(
                node,
                [...classes, "hidden"],
                size_vars(node)
            )}></div>

            <div {...extract_props(
                node,
                [...classes, "anchor"],
                span as CSSProperties
            )}
                data-id={undefined}
                data-pick-id={node.id}
            >
                {body}
            </div>
        </>
    )
}