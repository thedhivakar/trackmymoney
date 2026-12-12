import React from "react";

const renderInline = (line: string): React.ReactNode[] =>
    line
        .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
        .filter(Boolean)
        .map((part, index) => {
            if (part.startsWith("**") && part.endsWith("**")) {
                return (
                    <strong key={index} className="font-semibold">
                        {part.slice(2, -2)}
                    </strong>
                );
            }
            if (part.startsWith("*") && part.endsWith("*")) {
                return (
                    <strong key={index} className="font-semibold">
                        {part.slice(1, -1)}
                    </strong>
                );
            }
            return <React.Fragment key={index}>{part}</React.Fragment>;
        });

export interface CoachMessageTextProps {
    content: string;
}

export const CoachMessageText: React.FC<CoachMessageTextProps> = ({
    content,
}) => (
    <div className="space-y-0.5">
        {content.split("\n").map((line, index) => (
            <span key={index} className="block min-h-[0.6rem]">
                {line ? renderInline(line) : "\u00A0"}
            </span>
        ))}
    </div>
);

export default CoachMessageText;
