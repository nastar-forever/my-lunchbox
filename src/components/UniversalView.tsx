import CompartmentView from "./compartment/CompartmentView";
import { type Node } from "./typed/compartment";
import PartView from "./part/PartView";
import type { SpanStyle } from "./typed/finder";

interface Props {
    spans?: Record<string, SpanStyle>,
    node: Node,
    className?: string,
    extra_components?: (node: Node) => React.ReactNode
}

export default function UniversalView({spans, node, extra_components, className}: Props) {
    return node.type === "part" ? (
        <PartView span={spans?.[node.id]} className={className} node={node} extra_components={extra_components} />
    ) : (
        <CompartmentView spans={spans} className={className} node={node} extra_components={extra_components} />
    )
}