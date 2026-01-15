'use client';

import { motion } from 'framer-motion';
import { Zap, Users, BarChart3 } from 'lucide-react';

export function Features() {
    return (
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        <span className="bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                            Everything You Need
                        </span>
                    </h2>
                    <p className="text-xl text-gray-600 dark:text-gray-400">
                        Powerful features to supercharge your workflow
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: Zap,
                            title: 'AI Task Prioritization',
                            description: 'Smart algorithms automatically rank tasks by urgency, impact, and dependencies.',
                            gradient: 'from-yellow-400 to-orange-500',
                        },
                        {
                            icon: Users,
                            title: 'Real-Time Collaboration',
                            description: 'Work together seamlessly with live updates, comments, and team chat.',
                            gradient: 'from-blue-400 to-cyan-500',
                        },
                        {
                            icon: BarChart3,
                            title: 'Productivity Analytics',
                            description: 'Get actionable insights with personal and team performance dashboards.',
                            gradient: 'from-purple-400 to-pink-500',
                        },
                    ].map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="group p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-2xl transition-all"
                        >
                            <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <feature.icon className="w-6 h-6 text-white" />
                            </div>
                            <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
