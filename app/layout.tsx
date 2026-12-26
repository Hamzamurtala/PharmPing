import type { Metadata, Viewport } from "next";
import {
  Red_Hat_Display,
  Radio_Canada_Big,
  Spline_Sans_Mono,
} from "next/font/google";
import { Toaster } from "sonner";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import "./globals.css";

const redHatDisplay = Red_Hat_Display({
  variable: "--font-red-hat-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const radioCanadaBig = Radio_Canada_Big({
  variable: "--font-radio-canada-big",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-sans-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "PharmPing — Real-Time Pharmacy Stock Verification",
    template: "%s | PharmPing",
  },
  description:
    "Find hard-to-get medications near you without the runaround. Broadcast once to verified local pharmacies and lock guaranteed pickup holds.",
  applicationName: "PharmPing",
  icons: {
    icon: "/images/medping-icon.png",
    apple: "/images/medping-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "PharmPing",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#00685D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${redHatDisplay.variable} ${radioCanadaBig.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-ink">
        <PwaRegister />
        {children}
        <Toaster
          position="top-center"
          richColors
          toastOptions={{
            style: {
              fontFamily: "var(--font-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
