import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy | Juice Box Studios",
  description: "What Juice Box Studios keeps when you visit the site or join the email list.",
  alternates: { canonical: "/privacy" },
};

const heading = "font-title mt-10 text-xl";

export default function PrivacyPage() {
  return (
    <div className="font-body flex min-h-screen flex-col bg-white text-ink">
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 text-lg leading-relaxed text-ink/85">
        <a href="/" className="inline-flex min-h-11 items-center font-bold underline">Back to Juice Box Studios</a>
        <h1 className="font-title mt-8 text-4xl text-ink sm:text-5xl">Privacy</h1>
        <p className="mt-2 text-base text-ink/70">Last updated December 27, 2026</p>

        <h2 className={heading}>The email list</h2>
        <p className="mt-2">If you sign up, we store your email address, the date, and the ad or website that brought you here. We use them to send studio news and to learn which ads work. We do not sell them or share them with advertisers.</p>

        <h2 className={heading}>Visits</h2>
        <p className="mt-2">We may count visits, downloads and signups with Vercel Web Analytics. It does not use cookies, and we cannot see who you are from it.</p>

        <h2 className={heading}>Who runs the machines</h2>
        <p className="mt-2">Vercel hosts this site and Neon hosts its database. Demo downloads come from GitHub. Each of them handles technical details such as your IP address in order to do that.</p>

        <h2 className={heading}>Leaving the list</h2>
        <p className="mt-2">Write to <a href={`mailto:${contactEmail}`} className="font-bold underline">{contactEmail}</a> and we will delete your address, or tell you what we have stored about you.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
