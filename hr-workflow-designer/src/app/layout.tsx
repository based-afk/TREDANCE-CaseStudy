import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HR Workflow Designer | Tredence Studio",
  description: "Visual workflow designer for HR processes — onboarding, leave approval, document verification and more. Built with React Flow.",
  keywords: ["HR", "workflow", "designer", "React Flow", "automation", "onboarding"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
