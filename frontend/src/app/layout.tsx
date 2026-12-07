import type { Metadata } from "next";
import "./globals.css";
import "react-datepicker/dist/react-datepicker.css";

export const metadata: Metadata = {
  title: "Homestay Dorm - Contract Management",
  description: "Contract and handover workflow for Homestay Dorm",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
