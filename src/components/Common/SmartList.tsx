

export const SmartList = ({ text, color = "emerald", className = "" }: { text: string, color?: string, className?: string }) => {
    if (!text) return null;

    // 1. Try splitting by explicit newlines or HTML breaks
    let items = text.split(/\\n|\n|<br\s*\/?>/g).filter(line => line.trim().length > 0);

    // 2. HEURISTIC FALLBACK: If we only have 1 item (a giant paragraph) and it's long, 
    // try to split by sentences (. ! ?) to create an intelligent list.
    if (items.length === 1 && items[0].length > 150) {
        items = items[0]
            // Split by punctuation followed by space, keeping the punctuation
            .replace(/([.!?])\s+(?=[A-Z])/g, "$1|")
            .split("|")
            .filter(line => line.trim().length > 0);
    }

    if (items.length <= 1) return <p className={className}>{text}</p>;

    // Map simple color names to tailwind classes
    const bulletColor = color === 'red' ? 'bg-error' :
        color === 'blue' ? 'bg-info' :
            color === 'pink' ? 'bg-pink-400' :
                color === 'purple' ? 'bg-accent' :
                    color === 'emerald' ? 'bg-primary' : 'bg-text-muted';

    return (
        <ul className={`space-y-2 ${className}`}>
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                    <span className={`mt-2 w-1.5 h-1.5 rounded-full ${bulletColor} shrink-0 opacity-80`} />
                    <span className="leading-relaxed">{item}</span>
                </li>
            ))}
        </ul>
    );
};
