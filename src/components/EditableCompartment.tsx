import "../index.css";
import "./css/EditableCompartment.css";

import {type Direction} from "./components";

interface Props {
    on_split: (dir: Direction, append: boolean) => void
};

export default function SplitGrabControls({on_split}: Props) {
    return (
        <div>
            <div>
                <button className="grab left">.</button>
                <button className="split left" onClick={() => {on_split("row", false)}}>+</button>
            </div>
            <div>
                <button className="grab right">.</button>
                <button className="split right" onClick={() => {on_split("row", true)}}>+</button>
            </div>
            <div>
                <button className="grab top">.</button>
                <button className="split top" onClick={() => {on_split("column", false)}}>+</button>
            </div>
            <div>
                <button className="grab bottom">.</button>
                <button className="split bottom" onClick={() => {on_split("column", true)}}>+</button>
            </div>
        </div>
    );
}