import { FONTS, ALIGNS } from "../typed/part";
import { type PartContent } from "../typed/part";
import Markdown from "react-markdown";

import "../../index.css";
import "../css/part.css";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import type { CSSProperties } from "react";
import { TEXT_ALIGNS } from "../typed/interface";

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
                    height: "100%",
                    containerType: "size"
                }}>
                    <div className="md" style={{
                        width: "100%",
                        fontSize: content.font_size,
                        fontWeight: content.bold ? "bold" : "normal",
                        fontStyle: content.italic ? "italic" : "normal",
                        fontFamily: FONTS[content.font],
                        textAlign: TEXT_ALIGNS[content.align],
                        translate: `${content.offset_x}cqw calc(var(--lunchbox-depth) / 2 + ${content.offset_y}cqh)`,
                        overflowWrap: "anywhere",

                        "--text-color": content.text_color
                    } as CSSProperties}>
                        <Markdown remarkPlugins={[remarkGfm, remarkBreaks]}>{content.text}</Markdown>
                    </div>
                </div>
            )
        
        case "image":
            return content.src ? (
                <div className="image-wrapper" style={{
                    display:"flex",
                    flexDirection:"column",
                    justifyContent: JUSTIFY_MAP[content.justify],
                    alignItems: JUSTIFY_MAP[content.align],
                    containerType: "size"
                }}>
                    <img src={content.src} alt="" style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        scale: content.scale,
                        translate: `${content.offset_x}cqw ${content.offset_y}cqh`,
                        transformOrigin: `${ALIGNS[content.align]} ${["top", "center", "bottom"][content.justify]}`
                    }} />
                </div>
            ) : null
    }
}