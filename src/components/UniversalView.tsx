import CompartmetView from "./compartment/CompartmentView";
import { type Node } from "./typed/compartment";
import PartView from "./part/PartView";

interface Props {
    node: Node,
    className?: string,
    extra_components?: (node: Node) => React.ReactNode
}

export default function UniversalView({node, extra_components, className}: Props & ExtraComponents) {
    return node.type === "part" ? (
        <PartView className={className} node={node} extra_components={extra_components} />
    ) : (
        <CompartmetView className={className} node={node} extra_components={extra_components} />
    )
}