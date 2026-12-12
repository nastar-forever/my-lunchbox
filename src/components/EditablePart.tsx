import { create_part, type EditMenu, type Part } from "./components";
import "./css/EditableCompartment.css";
import "./css/EditablePart.css";

export const EDIT_WRAP_CLASS = "editwrap"

export function PartEditControls() {
    return (
        <div className="editpart">
            <button>+</button>
        </div>
    );
}

export function create_editable_part(): Part {
    return create_part(
        100, 100,
        PartEditControls(), ["editable"]
    )
}


interface EditMenuProps {
    menu: EditMenu
};
export function EditMenuView({menu}: EditMenuProps) {
    return (
        <div>
            <p>{menu.part_type}</p>
        </div>
    );
}