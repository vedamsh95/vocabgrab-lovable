import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/auth';
import { Loader2, Search, Activity, AlertCircle, Clock, User } from 'lucide-react';


interface Log {
    id: string;
    user_id: string;
    action_type: string;
    details: any;
    created_at: string;
    profiles?: { email: string };
}

export const AdminActivityFeed: React.FC = () => {
    const [logs, setLogs] = useState<Log[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        fetchLogs();

        // Real-time subscription
        const channel = supabase
            .channel('admin-feed')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs' }, (payload) => {
                const newLog = payload.new as Log;
                // Fetch user email for the new log
                supabase.from('profiles').select('email').eq('id', newLog.user_id).single()
                    .then(({ data }) => {
                        setLogs(prev => [{ ...newLog, profiles: data } as Log, ...prev].slice(0, 50));
                    });
            })
            .subscribe();

        return () => { supabase.removeChannel(channel); };
    }, []);

    const fetchLogs = async () => {
        setIsLoading(true);
        const { data, error } = await supabase
            .from('activity_logs')
            .select('*, profiles(email)')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) console.error(error);
        else setLogs(data as any || []);
        setIsLoading(false);
    };

    const getIcon = (type: string) => {
        if (type.includes('SEARCH')) return <Search size={16} className="text-blue-400" />;
        if (type.includes('ROLEPLAY')) return <Activity size={16} className="text-emerald-400" />;
        if (type.includes('ERROR')) return <AlertCircle size={16} className="text-red-400" />;
        return <Clock size={16} className="text-slate-400" />;
    };

    const filteredLogs = filter === 'ALL' ? logs : logs.filter(l => l.action_type.includes(filter));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Activity className="text-blue-500" />
                    Live Activity Feed
                </h2>
                <div className="flex gap-2">
                    {['ALL', 'SEARCH', 'ROLEPLAY', 'ERROR'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-500" /></div>
            ) : (
                <div className="space-y-3">
                    {filteredLogs.map(log => (
                        <div key={log.id} className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl flex items-start gap-4 hover:border-slate-700 transition-colors">
                            <div className="mt-1 p-2 rounded-lg bg-slate-950 border border-slate-800">
                                {getIcon(log.action_type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <span className="text-sm font-bold text-white uppercase tracking-wide">
                                        {log.action_type.replace('_', ' ')}
                                    </span>
                                    <span className="text-xs text-slate-500 font-mono">
                                        {new Date(log.created_at).toLocaleString()}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-300 mt-1 font-mono break-all">
                                    {JSON.stringify(log.details)}
                                </div>
                                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                                    <User size={12} />
                                    {log.profiles?.email || 'Unknown User'}
                                    <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-400">
                                        {log.user_id.slice(0, 8)}...
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredLogs.length === 0 && (
                        <div className="text-center p-10 text-slate-500 italic">No logs found.</div>
                    )}
                </div>
            )}
        </div>
    );
};
