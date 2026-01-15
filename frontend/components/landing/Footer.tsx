'use client';

import { Sparkles } from 'lucide-react';

export function Footer() {
    return (
        <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto text-center">
                <div className="flex items-center justify-center space-x-2 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold">FlowSpace</span>
                </div>
                <p className="text-gray-400 mb-4">
                    AI-Powered Workspace Management Platform
                </p>
                <div className="flex justify-center space-x-6 mb-8 text-gray-400">
                    <a href="#" className="hover:text-white transition-colors">Privacy</a>
                    <a href="#" className="hover:text-white transition-colors">Terms</a>
                    <a href="#" className="hover:text-white transition-colors">Twitter</a>
                    <a href="#" className="hover:text-white transition-colors">GitHub</a>
                </div>
                <p className="text-gray-500 text-sm">
                    © {new Date().getFullYear()} FlowSpace. Built with ❤️ for productive teams.
                </p>
            </div>
        </footer>
    );
}
