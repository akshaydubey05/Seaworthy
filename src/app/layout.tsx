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
  themeColor: "#0b0d10",
};

const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const clerkAppearance = {
  variables: {
    colorPrimary: "#c8f36a",
    colorBackground: "#12161b",
    colorText: "#eef2f6",
    colorTextSecondary: "#8b98a5",
    colorInputBackground: "#0b0d10",
    colorInputText: "#eef2f6",
    colorDanger: "#ff7b72",
    colorSuccess: "#c8f36a",
    borderRadius: "14px",
    fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    card: "shadow-none border border-[rgba(173,186,199,0.14)] bg-[#12161b]/90 backdrop-blur-xl",
    headerTitle: "tracking-[-0.03em] text-[#eef2f6]",
    headerSubtitle: "text-[#8b98a5]",
    socialButtonsBlockButton: "border-[rgba(173,186,199,0.16)] bg-white/[0.02] hover:bg-white/[0.05] text-[#eef2f6]",
    formFieldLabel: "text-[#8b98a5]",
    formFieldInput: "bg-[#0b0d10] border-[rgba(173,186,199,0.16)] text-[#eef2f6]",
    formButtonPrimary: "bg-[#c8f36a] text-[#0b0d10] hover:bg-[#daf77f] font-semibold normal-case tracking-normal",
    footerActionLink: "text-[#c8f36a] hover:text-[#daf77f]",
    identityPreviewText: "text-[#eef2f6]",
    identityPreviewEditButton: "text-[#c8f36a]",
    formFieldInputShowPasswordButton: "text-[#8b98a5] hover:text-[#eef2f6]",
    dividerLine: "bg-[rgba(173,186,199,0.14)]",
    dividerText: "text-[#8b98a5]",
    alertText: "text-[#eef2f6]",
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
    <html lang="en" className={`${bricolage.variable} ${dmMono.variable}`}>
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