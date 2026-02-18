import { useState, useEffect } from 'react';
import { nano } from '../lib/nano';

export type NanoStatus = 'ready' | 'downloading' | 'unavailable' | 'checking';

export function useNano() {
    const [status, setStatus] = useState<NanoStatus>(nano.status);

    useEffect(() => {
        // Subscribe to status changes
        const handleStatusChange = (newStatus: NanoStatus) => {
            setStatus(newStatus);
        };

        nano.on('status', handleStatusChange);

        // Initial check
        nano.checkAvailability();

        return () => {
            nano.off('status', handleStatusChange);
        };
    }, []);

    const checkGrammar = async (text: string) => {
        if (status !== 'ready') return text;
        return nano.checkGrammar(text);
    };

    const generateReplies = async (context: string) => {
        if (status !== 'ready') return [];
        return nano.generateReplies(context);
    };

    return {
        status,
        isReady: status === 'ready',
        checkGrammar,
        generateReplies
    };
}
