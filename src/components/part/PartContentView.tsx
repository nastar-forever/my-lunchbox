import { FONTS, ALIGNS } from "../typed/part";
import { type PartContent } from "../typed/part";

import "../../index.css";
import "../css/part.css";

const JUSTIFY_MAP = [
    "flex-start", "center", "flex-end",
]

export default function PartContentView({content}: {content: PartContent}) {
    switch (content.type) {
        case "empty":
        case "reference":
            return null;
        
        case "text":
            return (
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "safe " + JUSTIFY_MAP[content.justify],
                    padding: content.padding + "rem",
                    paddingTop: content.padding + "rem",
                    paddingBottom: content.padding + "rem",
                    boxSizing: "border-box",
                    width: "100%",
                    height: "100%"
                }}>
                    <span style={{
                        width: "100%",
                        fontSize: content.font_size,
                        fontWeight: content.bold ? "bold" : "normal",
                        fontStyle: content.italic ? "italic" : "normal",
                        fontFamily: FONTS[content.font],
                        textAlign: ALIGNS[content.align],
                        translate: "0 calc(var(--lunchbox-depth) / 2)",
                        overflowWrap: "anywhere"
                    }}>{content.text}</span>
                </div>
            )
        
        case "image":
            return content.src ? (
                <div className="image-wrapper" style={{
                    display:"flex",
                    flexDirection:"column",
                    justifyContent: JUSTIFY_MAP[content.justify],
                    alignItems: JUSTIFY_MAP[content.align]
                }}>
                    <img src={content.src} alt="" style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        scale: content.scale
                    }} />
                </div>
            ) : null
    }
}