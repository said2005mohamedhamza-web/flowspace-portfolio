import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FlowSpace - AI-Powered Workspace Management",
  description: "Boost your team's productivity with AI-driven task prioritization, smart scheduling, and real-time collaboration.",
  keywords: ["productivity", "task management", "AI", "workspace", "collaboration", "SaaS"],
  authors: [{ name: "FlowSpace Team" }],
  openGraph: {
    title: "FlowSpace - AI-Powered Workspace Management",
    description: "Boost your team's productivity with AI-driven insights",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
