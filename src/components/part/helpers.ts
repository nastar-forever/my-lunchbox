import { overrides_to_vars } from "../compartment/helpers";
import { type Node } from "../typed/compartment";

export function extract_props(node: Node, extra_classes: string[] = [], extra_styles: React.CSSProperties = {}) {
    const own_vars = node.type === "part" ? {} : overrides_to_vars(node.properties);

    return {
        className: node.classes.concat(extra_classes).join(" "),
        style: {
            ...Object.fromEntries(
                Object.entries({...own_vars, ...node.vars}).map(([key, val]) => [`--${key}`, val])
            ),
            ...extra_styles
        } as React.CSSProperties,
        
        "data-id": node.id
    };
}

export function size_vars(node: Node): React.CSSProperties {
    const unit = node.type === "master" ? "rem" : "%"

    return {
        "--width": node.size_w + unit,
        "--height": node.size_h + unit
    } as React.CSSProperties;
}

export const C_COMPARTMENT = ["compartment"]; // c = classes
export const C_PART = ["part"]