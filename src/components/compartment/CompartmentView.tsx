import { extract_props, C_COMPARTMENT, size_vars } from "../part/helpers";
import type { Compartment, Node } from "../typed/compartment";
import UniversalView from "../UniversalView";

import "../../index.css";
import "../css/compartment.css";
import type { SpanStyle } from "../typed/finder";

interface Props {
    spans?: Record<string, SpanStyle>,
    node: Compartment,
    extra_components?: (node: Node) => React.ReactNode,
    className?: string
}

export default function CompartmentView({ spans, node, className, extra_components}: Props) {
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
                <UniversalView spans={spans} className={className} key={child.id} node={child} extra_components={extra_components} />
            ))}
            
            {/* {node.type === "branch" && node.children.length === 0 && extra_components?.(node)} */}
        </div>
    )
}