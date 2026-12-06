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
  themeColor: "#08090a",
};

const clerkEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

const clerkAppearance = {
  variables: {
    colorPrimary: "#c8f36a",
    colorBackground: "#0d0f12",
    colorText: "#e8ebee",
    colorTextSecondary: "#8b939c",
    colorInputBackground: "#090b0d",
    colorInputText: "#e8ebee",
    colorDanger: "#ff8278",
    colorSuccess: "#c8f36a",
    borderRadius: "8px",
    fontFamily: "var(--font-instrument-sans), ui-sans-serif, system-ui, sans-serif",
  },
  elements: {
    rootBox: "w-full",
    card: "shadow-none border border-[#1b1f24] bg-[#0d0f12]",
    headerTitle: "tracking-[-0.03em] text-[#e8ebee]",
    headerSubtitle: "text-[#8b939c]",
    socialButtonsBlockButton: "border-[#2b3037] bg-transparent hover:bg-[#111418] text-[#e8ebee]",
    formFieldLabel: "text-[#8b939c]",
    formFieldInput: "bg-[#090b0d] border-[#2b3037] text-[#e8ebee]",
    formButtonPrimary: "bg-[#c8f36a] text-[#08090a] hover:bg-[#d9fa8c] font-semibold normal-case tracking-normal",
    footerActionLink: "text-[#c8f36a] hover:text-[#d9fa8c]",
    identityPreviewText: "text-[#e8ebee]",
    identityPreviewEditButton: "text-[#c8f36a]",
    formFieldInputShowPasswordButton: "text-[#8b939c] hover:text-[#e8ebee]",
    dividerLine: "bg-[#1b1f24]",
    dividerText: "text-[#8b939c]",
    alertText: "text-[#e8ebee]",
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