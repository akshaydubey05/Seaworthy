import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { DM_Mono, Instrument_Sans } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const description =
  "Seaworthy scans AI-built apps for exposed secrets, missing auth, unsafe Supabase rules, and other launch risks before you charge money.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Seaworthy — Security checks for AI-built apps",
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    url: site.url,
    siteName: site.name,
    title: "Seaworthy — Security checks for AI-built apps",
    description:
      "A pre-launch security check for AI-built apps. Find critical issues, get evidence, and fix them before customers do.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Seaworthy — Security checks for AI-built apps",
    description:
      "A pre-launch security check for AI-built apps. Find critical issues, get evidence, and fix them before customers do.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#121614",
};

const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const clerkAppearance = {
  variables: {
    colorPrimary: "#96b397",
    colorBackground: "#171d19",
    colorText: "#f2f5f1",
    colorTextSecondary: "#a3aca5",
    colorInputBackground: "#0f1411",
    colorInputText: "#f2f5f1",
    colorDanger: "#ff9696",
    colorSuccess: "#95b095",
    borderRadius: "14px",
    fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    card: "shadow-[0_30px_100px_rgba(0,0,0,0.45)] border border-[rgba(236,241,236,0.12)]",
    headerTitle: "tracking-[-0.03em]",
    formButtonPrimary: "bg-[#96b397] text-[#131813] hover:bg-[#aec6af]",
  },
} as const;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = (
    <>
      <a className="skip-link" href="#top">Skip to content</a>
      {children}
    </>
  );

  return (
    <html lang="en" className={`${instrumentSans.variable} ${dmMono.variable}`}>
      <body>
        {clerkEnabled ? (
          <ClerkProvider appearance={clerkAppearance}>{content}</ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}