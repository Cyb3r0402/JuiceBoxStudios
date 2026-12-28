import { contactEmail, socialLinks } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="bg-ink py-8">
      <div className="mx-auto flex max-w-7xl flex-wrap px-5 sm:px-8 items-center justify-between gap-x-8 gap-y-4 text-white/80">
        <p>&copy; {new Date().getFullYear()} Juice Box Studios</p>
        <ul className="flex flex-wrap gap-x-6">
          {socialLinks.map((link) => <li key={link.label}><a href={link.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center hover:text-white hover:underline">{link.label}</a></li>)}
          <li><a href={`mailto:${contactEmail}`} className="inline-flex min-h-11 items-center hover:text-white hover:underline">{contactEmail}</a></li>
          <li><a href="/privacy" className="inline-flex min-h-11 items-center hover:text-white hover:underline">Privacy</a></li>
        </ul>
      </div>
    </footer>
  );
}
