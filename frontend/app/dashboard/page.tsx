'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { motion } from 'framer-motion';
import { Plus, Clock, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'; // Added Loader2
import { useEffect, useState } from 'react';
import { getDashboardStats } from '@/lib/api';
import { formatDistanceToNow } from 'date-fns'; // Make sure to install date-fns if not present, or use a simple formatter

export default function DashboardPage() {
    const user = useAuthStore((state) => state.user);
    const [statsData, setStatsData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await getDashboardStats();
                setStatsData(response.data);
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchStats();
        }
    }, [user]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    // Default values if data fetch fails or is empty
    const { stats, recentTasks } = statsData || {
        stats: { totalTasks: 0, inProgressTasks: 0, overdueTasks: 0, completedTasks: 0 },
        recentTasks: []
    };

    const statCards = [
        { name: 'Total Tasks', value: stats.totalTasks, icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
        { name: 'In Progress', value: stats.inProgressTasks, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
        { name: 'Overdue', value: stats.overdueTasks, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
        { name: 'Completed', value: stats.completedTasks, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Hello, {user?.name || 'User'}! 👋
                    </h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Here's what's happening with your projects today.
                    </p>
                </div>
                <div className="mt-4 sm:mt-0">
                    <button className="flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all">
                        <Plus className="w-4 h-4 mr-2" />
                        New Task
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((item, index) => (
                    <motion.div
                        key={item.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-xl border border-gray-100 dark:border-gray-700"
                    >
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className={`flex-shrink-0 rounded-lg p-3 ${item.bg}`}>
                                    <item.icon className={`h-6 w-6 ${item.color}`} />
                                </div>
                                <div className="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                                            {item.name}
                                        </dt>
                                        <dd>
                                            <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                                                {item.value}
                                            </div>
                                        </dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 shadow rounded-xl border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Recent Tasks</h3>
                    {recentTasks.length > 0 ? (
                        <div className="space-y-4">
                            {recentTasks.map((task: any) => (
                                <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-2 rounded-full ${task.status === 'DONE' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{task.title}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{task.project?.name || 'No Project'}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                        {/* Simple mock date formatting if date-fns not installed, or try-catch */}
                                        {new Date(task.updatedAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-500 text-sm">No recent tasks found.</p>
                    )}
                </div>

                <div className="bg-white dark:bg-gray-800 shadow rounded-xl border border-gray-100 dark:border-gray-700 p-6">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Project Progress</h3>
                    <div className="flex items-center justify-center h-48 text-gray-400 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                        Chart Placeholder
                    </div>
                </div>
            </div>
        </div>
    );
}
