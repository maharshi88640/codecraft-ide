import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkAuthProvider } from "@/lib/clerk";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Code IDE - Professional Online Code Editor",
  description: "A VS Code-like IDE with multi-language support, real-time code execution, and modern UI",
  keywords: ["IDE", "code editor", "monaco", "nextjs", "react", "typescript", "programming"],
  authors: [{ name: "Code IDE Team", url: "https://github.com/maharshi88640/codecraft-ide" }],
  viewport: "width=device-width, initial-scale=1",
  themeColor: "#3b82f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkAuthProvider>
      <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col">{children}</body>
      </html>
    </ClerkAuthProvider>
  );
}
