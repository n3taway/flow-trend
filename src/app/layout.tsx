import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Flow Trend - X Timeline Tracker",
  description: "Track and visualize tweets from your favorite X users",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <div className="min-h-screen bg-background">
          <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
            <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6">
              <a href="/" className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6 text-primary"
                  fill="currentColor"
                >
                  <path d="M13.5 2c-.788 0-1.55.236-2.2.68A3.958 3.958 0 0 0 9.5 2C7.567 2 6 3.567 6 5.5c0 .403.072.79.196 1.152C4.318 7.58 3 9.393 3 11.5c0 2.37 1.592 4.36 3.762 4.954.156 1.972 1.834 3.546 3.862 3.546 1.058 0 2.012-.42 2.713-1.103A3.962 3.962 0 0 0 16.05 20c2.028 0 3.706-1.574 3.862-3.546C22.081 15.86 23.673 13.87 23.673 11.5c0-2.107-1.318-3.921-3.196-4.848A3.464 3.464 0 0 0 20.673 5.5c0-1.933-1.567-3.5-3.5-3.5-.788 0-1.55.236-2.2.68A3.937 3.937 0 0 0 13.5 2z" />
                </svg>
                <span className="text-lg font-semibold tracking-tight">
                  Flow Trend
                </span>
              </a>
            </div>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
