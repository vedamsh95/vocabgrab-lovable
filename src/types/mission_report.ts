
export interface MissionReport {
    outcome: 'success' | 'failure';
    final_score: number; // 0-100
    strengths: string[];
    weaknesses: string[];
    key_moment_analysis: string; // Specific feedback on a turning point
    director_notes: string; // Overall summary
}
