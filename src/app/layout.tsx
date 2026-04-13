import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOLARMAN Business",
  description: "SOLARMAN Business — Solar monitoring and management platform",
  icons: { icon: "/seo/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-white text-[rgb(81,85,97)] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
