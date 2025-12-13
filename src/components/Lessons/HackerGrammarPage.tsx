import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HackerGrammarView from './HackerGrammarView';
import { getActiveSet } from '../../lib/storage';
import type { HackerGrammarLesson } from '../../types/schema';

const HackerGrammarPage: React.FC = () => {
    const navigate = useNavigate();
    const [lesson, setLesson] = useState<HackerGrammarLesson | null>(null);

    useEffect(() => {
        const set = getActiveSet();
        if (set && set.grammarLessons && set.grammarLessons.length > 0) {
            // For now, allow selecting which lesson? Or just pick the first one/latest?
            // The prompt "Generate a grammar seminar" usually makes one big module?
            // Let's assume index 0 for now or implement a selector later.
            // Casting to HackerGrammarLesson - we assume the user has regenerated content matching the new schema.
            // If the schema is old, this might crash or show empty fields. 
            // The user accepted this "Breaking Change".
            setLesson(set.grammarLessons[0] as unknown as HackerGrammarLesson);
        } else {
            navigate('/library');
        }
    }, [navigate]);

    if (!lesson) return null;

    return <HackerGrammarView lesson={lesson} onClose={() => navigate('/library')} />;
};

export default HackerGrammarPage;
