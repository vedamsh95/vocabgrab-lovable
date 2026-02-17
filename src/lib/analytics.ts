import { supabase } from './auth';

/**
 * Logs a user activity to the database.
 * @param action_type The type of action (e.g., 'SEARCH', 'ROLEPLAY_START')
 * @param details Optional metadata about the action (e.g., search query, scenario title)
 * @param entity_id Optional ID of the specific entity involved (e.g., scenario_id)
 */
export const logActivity = async (
    action_type: string,
    details: Record<string, any> = {},
    entity_id?: string
) => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fire and forget - don't await the result to avoid blocking UI
        supabase.from('activity_logs').insert({
            user_id: user.id,
            action_type,
            details,
            entity_id
        }).then(({ error }) => {
            if (error) {
                console.warn('Failed to log activity:', error);
            }
        });
    } catch (err) {
        console.warn('Error in logActivity:', err);
    }
};
