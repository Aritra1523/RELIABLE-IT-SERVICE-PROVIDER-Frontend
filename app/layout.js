import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import ReduxProvider from "@/store/ReduxProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: {
    default: "AgencyFlow | IT Agency Business Management Platform",
    template: "%s | AgencyFlow",
  },
  description:
    "All-in-one CRM, project delivery, task tracking, and client portal built for modern IT agencies and software startups.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <ReduxProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </ReduxProvider>
      </body>
    </html>
  );
}
