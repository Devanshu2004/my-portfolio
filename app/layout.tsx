import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Home - Devanshu Joshi",
  description: "Devanshu Joshi Data Scientist - specializing in neural networks, statistical modeling, and end-to-end ML pipeline development.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
