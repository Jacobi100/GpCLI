import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { SiteHeader } from "@/components/layout/site-header";
import { UndoToast } from "@/components/layout/undo-toast";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Gradepoint: GPA and CGPA calculator", template: "%s | Gradepoint" },
  description: "Work out your GPA or CGPA on any grading scale. No account, and your grades never leave your browser.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#fafaf7",
};

// Runs before the first paint, so a saved dark theme never flashes white.
const themeScript = `try{if(localStorage.getItem("gradepoint:theme")==="dark")document.documentElement.classList.add("dark")}catch{}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-card px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <UndoToast />
        </MotionProvider>
      </body>
    </html>
  );
}
