'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Bell,
    Lock,
    Palette,
    Database,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Loader2
} from 'lucide-react';
import { seedDemoData } from '@/lib/api';

export default function SettingsPage() {
    const [seeding, setSeeding] = useState(false);
    const [seedStatus, setSeedStatus] = useState<null | 'success' | 'error'>(null);

    const handleSeed = async () => {
        setSeeding(true);
        setSeedStatus(null);
        try {
            await seedDemoData();
            setSeedStatus('success');
            // Refresh counts or redirect could happen here
        } catch (error) {
            console.error(error);
            setSeedStatus('error');
        } finally {
            setSeeding(false);
        }
    };

    const sections = [
        { id: 'profile', name: 'Profile Settings', icon: User, description: 'Manage your public profile and avatar' },
        { id: 'notifications', name: 'Notifications', icon: Bell, description: 'Configure how you receive alerts' },
        { id: 'security', name: 'Security', icon: Lock, description: 'Password and authentication settings' },
        { id: 'appearance', name: 'Appearance', icon: Palette, description: 'Customize the look and feel of FlowSpace' },
    ];

    return (
        <div className="space-y-6 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Manage your preferences and development tools
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Sidebar-like Navigation (Visual) */}
                <div className="space-y-1">
                    {sections.map((item) => (
                        <button
                            key={item.id}
                            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${item.id === 'profile'
                                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                                }`}
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            {item.name}
                        </button>
                    ))}
                    <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-700">
                        <button
                            className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                        >
                            <Database className="w-5 h-5 mr-3" />
                            Developer Tools
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Account Information</h3>
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500">Settings features are being rolled out. Check back soon for more options.</p>
                        </div>
                    </div>

                    {/* Developer Tools / Demo Section */}
                    <div className="bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30 p-6">
                        <div className="flex items-start">
                            <div className="flex-shrink-0 bg-amber-100 dark:bg-amber-900/50 p-3 rounded-lg">
                                <RefreshCw className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                            </div>
                            <div className="ml-4 flex-1">
                                <h3 className="text-lg font-semibold text-amber-900 dark:text-amber-100">Magic Seed (Demo Tools)</h3>
                                <p className="mt-1 text-sm text-amber-700 dark:text-amber-300">
                                    Instantly populate your account with professional-looking projects and tasks. Perfect for showcasing your portfolio!
                                </p>

                                <div className="mt-6">
                                    <button
                                        onClick={handleSeed}
                                        disabled={seeding || seedStatus === 'success'}
                                        className={`flex items-center justify-center px-6 py-2.5 rounded-lg shadow-sm text-sm font-bold text-white transition-all ${seedStatus === 'success'
                                                ? 'bg-green-600 cursor-default'
                                                : 'bg-amber-600 hover:bg-amber-700 active:scale-95'
                                            }`}
                                    >
                                        {seeding ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Seeding Data...
                                            </>
                                        ) : seedStatus === 'success' ? (
                                            <>
                                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                                Data Seeded!
                                            </>
                                        ) : (
                                            'Generate Demo Data'
                                        )}
                                    </button>

                                    {seedStatus === 'success' && (
                                        <motion.p
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mt-3 text-sm text-green-600 font-medium"
                                        >
                                            Success! Go to your Dashboard or Projects page to see the results.
                                        </motion.p>
                                    )}
                                    {seedStatus === 'error' && (
                                        <p className="mt-3 text-sm text-red-600 font-medium flex items-center">
                                            <AlertCircle className="w-4 h-4 mr-2" />
                                            Something went wrong. Please try again.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
