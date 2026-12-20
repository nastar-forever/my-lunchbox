import CompartmentView from "./compartment/CompartmentView";
import { type Node } from "./typed/compartment";
import PartView from "./part/PartView";
import type { SpanStyle } from "./typed/finder";
import type { CSSProperties } from "react";

interface Props {
    spans?: Record<string, SpanStyle>;
    node: Node;
    className?: string;
    extra_components?: (node: Node) => React.ReactNode;
    compawrap_styles?: CSSProperties;
}

export default function UniversalView({compawrap_styles, spans, node, extra_components, className}: Props) {
    return node.type === "part" ? (
        <PartView span={spans?.[node.id]} className={className} node={node} extra_components={extra_components} />
    ) : (
        <CompartmentView compawrap_styles={compawrap_styles} spans={spans} className={className} node={node} extra_components={extra_components} />
    )
}