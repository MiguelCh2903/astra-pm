import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { SSEProvider } from "@/components/providers/sse-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Astra Dashboard",
  description: "Personal productivity dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className={`${inter.className} h-full overflow-hidden`}>
        <QueryProvider>
          <SSEProvider>{children}</SSEProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
