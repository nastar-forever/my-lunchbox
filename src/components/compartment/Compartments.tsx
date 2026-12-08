import type { Compartment } from "./compartment";

import "./Compartments.css";
import "../../index.css";

type Props = {node: Compartment};
export function RowCompartments(props: Props) {
    return (
        <div>{
            props.node.children.map((child) => (
                <CompartmentsView key={child.id} node={child} />
            ))
        }</div>
    )
}

export function ColumnCompartments(props: Props) {
    return (
        <div>{
            props.node.children.map((child) => (
                <CompartmentsView key={child.id} node={child} />
            ))
        }</div>
    );
}

export function CompartmentsView(props: Props) {
    return props.node.direction === "row" ? (
        <RowCompartments node={props.node} />
    ) : (
        <ColumnCompartments node={props.node} />
    );
}