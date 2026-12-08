import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Mono } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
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
  themeColor: "#0d1114",
};

const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const clerkAppearance = {
  variables: {
    colorPrimary: "var(--color-accent)",
    colorBackground: "var(--color-paper-2)",
    colorText: "var(--color-ink)",
    colorTextSecondary: "var(--color-ink-2)",
    colorInputBackground: "var(--color-paper)",
    colorInputText: "var(--color-ink)",
    colorDanger: "var(--color-error)",
    colorSuccess: "var(--color-accent)",
    borderRadius: "4px",
    fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    card: "shadow-none border border-rule bg-paper-2",
    headerTitle: "tracking-[-0.03em] text-ink",
    headerSubtitle: "text-ink-2",
    socialButtonsBlockButton: "border-rule-2 bg-transparent hover:bg-paper-3 text-ink",
    formFieldLabel: "text-ink-2",
    formFieldInput: "bg-paper border-rule-2 text-ink",
    formButtonPrimary: "bg-accent text-accent-ink hover:bg-accent-hi font-medium normal-case tracking-normal",
    footerActionLink: "text-accent hover:text-accent-hi",
    identityPreviewText: "text-ink",
    identityPreviewEditButton: "text-accent",
    formFieldInputShowPasswordButton: "text-ink-2 hover:text-ink",
    dividerLine: "bg-rule",
    dividerText: "text-ink-2",
    alertText: "text-ink",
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
    <html lang="en" data-scroll-behavior="smooth" className={`${bricolage.variable} ${dmMono.variable}`}>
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