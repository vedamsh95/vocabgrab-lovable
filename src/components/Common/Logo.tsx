import { VocabGrabLogo } from './VocabGrabLogo';

interface LogoProps {
    size?: 'small' | 'medium' | 'large';
    className?: string;
    showText?: boolean; // Kept for compatibility, though SVG handles text
}

const Logo: React.FC<LogoProps> = ({ size = 'small', className = '' }) => {
    return (
        <VocabGrabLogo size={size} className={className} />
    );
};

export default Logo;
