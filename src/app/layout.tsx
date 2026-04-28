import type { Metadata } from "next";
import "./globals.css";
import { TrackingProvider } from "@/lib/store/tracking-context";

export const metadata: Metadata = {
  title: "FTT-Agent — Figma-to-Tracking Documentation",
  description:
    "AI-powered agent that connects to Figma via MCP, analyzes design layers, and generates standardized tracking documentation in seconds.",
  keywords: [
    "figma",
    "tracking",
    "analytics",
    "documentation",
    "event tracking",
    "product management",
    "MCP",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <TrackingProvider>
          <div className="app-wrapper">
            {children}
          </div>
        </TrackingProvider>
      </body>
    </html>
  );
}
