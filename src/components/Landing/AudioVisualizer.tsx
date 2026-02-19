import React from 'react';

interface AudioVisualizerProps {
    color?: 'gold' | 'clay' | 'azure' | 'parchment';
    bars?: number;
    className?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
    color = 'gold',
    bars = 5,
    className = ''
}) => {
    const colorClass = {
        gold: 'bg-gold',
        clay: 'bg-clay',
        azure: 'bg-azure',
        parchment: 'bg-parchment-100'
    }[color];

    return (
        <div className={`flex items-end space-x-1 h-6 ${className}`}>
            {Array.from({ length: bars }).map((_, i) => (
                <div
                    key={i}
                    className={`w-1 rounded-full animate-pulse-bar ${colorClass} origin-bottom`}
                    style={{
                        // Randomize height and animation delay slightly for organic feel
                        height: `${Math.max(40, Math.random() * 100)}%`,
                        animationDelay: `${i * 0.15}s`,
                        animationDuration: `${0.8 + Math.random() * 0.5}s`
                    }}
                />
            ))}
        </div>
    );
};
