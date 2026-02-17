import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/auth';
import { Search, Loader2, User, ChevronRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';

interface UserStat {
    id: string;
    email: string;
    role: string;
    tier: string;
    last_active: string;
    total_generations: number;
    created_at: string;
}

export const AdminUsersPage: React.FC = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState<UserStat[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setIsLoading(true);
        const { data, error } = await supabase.rpc('get_all_users_stats');
        if (error) {
            console.error("Failed to fetch users", error);
        } else {
            setUsers(data || []);
        }
        setIsLoading(false);
    };

    const filteredUsers = users.filter(u =>
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.id.includes(search)
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-white">Users</h2>
                    <p className="text-slate-400">Manage user accounts and view usage</p>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center gap-4">
                    <div className="text-center px-2">
                        <div className="text-2xl font-bold text-white">{users.length}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider">Total Users</div>
                    </div>
                    <div className="w-px h-8 bg-slate-800"></div>
                    <div className="text-center px-2">
                        <div className="text-2xl font-bold text-emerald-400">
                            {users.reduce((acc, u) => acc + (u.total_generations || 0), 0).toLocaleString()}
                        </div>
                        <div className="text-xs text-slate-500 uppercase tracking-wider">Total Generations</div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                <input
                    type="text"
                    placeholder="Search by email or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-12 pr-4 py-4 text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 transition-all placeholder:text-slate-600"
                />
            </div>

            {/* List */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-red-500" size={40} />
                </div>
            ) : (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">User</th>
                                <th className="p-4 font-medium">Tier</th>
                                <th className="p-4 font-medium">Generations</th>
                                <th className="p-4 font-medium">Last Active</th>
                                <th className="p-4 font-medium">Since</th>
                                <th className="p-4 font-medium"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {filteredUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    onClick={() => navigate(`/admin/users/${user.id}`)}
                                    className="hover:bg-slate-800/50 cursor-pointer transition-colors group"
                                >
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-red-500/10 group-hover:text-red-500 transition-colors">
                                                <User size={18} />
                                            </div>
                                            <div>
                                                <div className="font-medium text-white flex items-center gap-2">
                                                    {user.email}
                                                    {['vedamsh96@gmail.com', 'citiescraper@gmail.com'].includes(user.email) && <ShieldCheck size={14} className="text-emerald-400" />}
                                                </div>
                                                <div className="text-xs text-slate-500 font-mono">{user.id.slice(0, 8)}...</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={clsx(
                                            "px-2 py-1 rounded text-xs font-bold uppercase",
                                            user.tier === 'pro' ? "bg-purple-500/20 text-purple-400 border border-purple-500/20" : "bg-slate-800 text-slate-400 border border-slate-700"
                                        )}>
                                            {user.tier}
                                        </span>
                                    </td>
                                    <td className="p-4 text-white font-mono">
                                        {user.total_generations}
                                    </td>
                                    <td className="p-4 text-slate-400 text-sm">
                                        {user.last_active || 'Never'}
                                    </td>
                                    <td className="p-4 text-slate-500 text-sm">
                                        {user.created_at}
                                    </td>
                                    <td className="p-4 text-right">
                                        <ChevronRight size={20} className="text-slate-600 group-hover:text-white transition-colors ml-auto" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredUsers.length === 0 && (
                        <div className="p-10 text-center text-slate-500">
                            No users found matching "{search}"
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
