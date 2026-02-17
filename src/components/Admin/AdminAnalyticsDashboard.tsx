import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/auth';
import { Loader2, Search, TrendingUp, Users, Activity, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface TopSearch {
    query: string;
    count: number;
}

interface DailyActivity {
    date: string;
    count: number;
}

export const AdminAnalyticsDashboard: React.FC = () => {
    const [topSearches, setTopSearches] = useState<TopSearch[]>([]);
    const [dailyActivity, setDailyActivity] = useState<DailyActivity[]>([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            // 1. Top Searches
            const { data: searches } = await supabase.rpc('get_top_searches', { limit_count: 5 });
            if (searches) setTopSearches(searches);

            // 2. Daily Activity
            const { data: activity } = await supabase.rpc('get_daily_activity', { days: 7 });
            if (activity) setDailyActivity(activity);

            // 3. User Count (Approximation)
            const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
            if (count !== null) setTotalUsers(count);

        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-500" /></div>;

    // Max values for chart scaling
    const maxSearchCount = Math.max(...topSearches.map(s => s.count), 1);
    const maxActivityCount = Math.max(...dailyActivity.map(d => d.count), 1);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <BarChart2 className="text-blue-500" />
                Analytics Dashboard
            </h1>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
                    <div className="absolute right-4 top-4 text-slate-800 group-hover:text-slate-700 transition-colors"><Users size={48} /></div>
                    <div className="text-slate-400 text-sm font-medium uppercase tracking-wider">Total Users</div>
                    <div className="text-3xl font-bold text-white mt-1">{totalUsers}</div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
                    <div className="absolute right-4 top-4 text-slate-800 group-hover:text-slate-700 transition-colors"><Search size={48} /></div>
                    <div className="text-slate-400 text-sm font-medium uppercase tracking-wider">Top Search</div>
                    <div className="text-3xl font-bold text-white mt-1 truncate max-w-[80%]">
                        {topSearches[0]?.query || 'N/A'}
                    </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden group">
                    <div className="absolute right-4 top-4 text-slate-800 group-hover:text-slate-700 transition-colors"><Activity size={48} /></div>
                    <div className="text-slate-400 text-sm font-medium uppercase tracking-wider">Activity Today</div>
                    <div className="text-3xl font-bold text-white mt-1">
                        {dailyActivity[dailyActivity.length - 1]?.count || 0}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Searches Chart */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Search size={18} className="text-emerald-400" />
                        Top Searches
                    </h3>
                    <div className="space-y-4">
                        {topSearches.length === 0 ? <div className="text-slate-500 italic">No search data yet.</div> :
                            topSearches.map((item, idx) => (
                                <div key={idx} className="space-y-1">
                                    <div className="flex justify-between text-xs text-slate-400">
                                        <span className="font-mono">"{item.query}"</span>
                                        <span>{item.count}</span>
                                    </div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(item.count / maxSearchCount) * 100}%` }}
                                            transition={{ duration: 1, delay: idx * 0.1 }}
                                            className="h-full bg-emerald-500 rounded-full"
                                        />
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>

                {/* Daily Activity Chart */}
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <TrendingUp size={18} className="text-blue-400" />
                        Daily Activity (Last 7 Days)
                    </h3>
                    <div className="h-48 flex items-end gap-2">
                        {dailyActivity.length === 0 ? <div className="w-full text-center text-slate-500 italic self-center">No activity data yet.</div> :
                            dailyActivity.map((day, idx) => (
                                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                                    <div className="relative w-full flex-1 flex items-end">
                                        {/* Bar */}
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${(day.count / maxActivityCount) * 100}%` }}
                                            transition={{ duration: 0.5, delay: idx * 0.1 }}
                                            className="w-full bg-blue-500/20 border border-blue-500/50 rounded-t-sm hover:bg-blue-500/40 transition-colors relative group-hover:shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                                        >
                                            {/* Tooltip */}
                                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 border border-slate-700">
                                                {day.count} actions
                                            </div>
                                        </motion.div>
                                    </div>
                                    <span className="text-[10px] text-slate-500 font-mono rotate-0 truncate w-full text-center">
                                        {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
                                    </span>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
