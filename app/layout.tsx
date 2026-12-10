import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import MotionProvider from "@/components/motion/MotionProvider";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", axes: ["opsz", "SOFT"] });
const body = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://devanshu-joshi-portfolio.netlify.app"),
  title: { default: "Devanshu Joshi · Data Scientist", template: "%s · Devanshu Joshi" },
  description:
    "Devanshu Joshi: data scientist in Boston. Real-time F1 forecasting research at Boston University, public-interest data at MuckRock, production deep learning.",
  openGraph: {
    title: "Devanshu Joshi · Data Scientist",
    description: "Real-time F1 forecasting, public-interest data, production deep learning.",
    type: "website",
    images: ["/media/pitwall-poster.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#05101A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
