'use client';

import { Bell, Search, Menu } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
    const user = useAuthStore((state) => state.user);

    return (
        <header className="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                <button
                    type="button"
                    className="md:hidden p-2 -ml-2 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
                    onClick={onMenuClick}
                >
                    <Menu className="w-6 h-6" />
                </button>

                <div className="flex flex-1 justify-between items-center ml-4 md:ml-0">
                    <div className="flex-1 max-w-md hidden sm:block">
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg leading-5 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
                                placeholder="Search projects, tasks..."
                            />
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <button className="p-2 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 relative">
                            <Bell className="w-6 h-6" />
                            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-900"></span>
                        </button>

                        <div className="flex items-center space-x-3 pl-4 border-l border-gray-200 dark:border-gray-700">
                            <div className="flex flex-col text-right hidden sm:block">
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                    {user?.name || 'User'}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    {user?.email || 'user@example.com'}
                                </span>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium">
                                {user?.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
