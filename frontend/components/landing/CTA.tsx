'use client';

import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export function CTA() {
    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6 }}
                    viewport={{ once: true }}
                    className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-12 text-center"
                >
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                            Ready to Transform Your Workflow?
                        </h2>
                        <p className="text-xl text-blue-100 mb-8">
                            Join 10,000+ teams already using FlowSpace
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                            <Link
                                href="/auth/register"
                                className="px-8 py-4 bg-white text-blue-600 rounded-xl font-semibold hover:shadow-2xl transform hover:scale-105 transition-all flex items-center space-x-2"
                            >
                                <span>Start Free Trial</span>
                                <ArrowRight className="w-5 h-5" />
                            </Link>
                        </div>
                        <div className="mt-6 flex items-center justify-center space-x-6 text-white/90">
                            <div className="flex items-center space-x-2">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>No credit card required</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>14-day free trial</span>
                            </div>
                        </div>
                    </div>
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
                </motion.div>
            </div>
        </section>
    );
}
