import React from "react";

const renderInline = (line: string): React.ReactNode[] =>
    line
        .split(/(\*[^*]+\*)/g)
        .filter(Boolean)
        .map((part, index) => {
            if (part.startsWith("*") && part.endsWith("*")) {
                return (
                    <strong key={index} className="font-semibold">
                        {part.slice(1, -1)}
                    </strong>
                );
            }
            return <React.Fragment key={index}>{part}</React.Fragment>;
        });

export interface WhatsAppTextProps {
    content: string;
}

export const WhatsAppText: React.FC<WhatsAppTextProps> = ({ content }) => (
    <div className="space-y-0.5">
        {content.split("\n").map((line, index) => (
            <span key={index} className="block min-h-[0.6rem]">
                {line ? renderInline(line) : "\u00A0"}
            </span>
        ))}
    </div>
);

export default WhatsAppText;
