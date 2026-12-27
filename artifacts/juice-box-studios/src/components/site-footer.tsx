import { contactEmail, socialLinks } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="bg-ink px-5 sm:px-8 py-10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-4 text-white/80">
        <p>&copy; {new Date().getFullYear()} Juice Box Studios</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {socialLinks.map((link) => <li key={link.label}><a href={link.url} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">{link.label}</a></li>)}
          <li><a href={`mailto:${contactEmail}`} className="hover:text-white hover:underline">{contactEmail}</a></li>
          <li><a href="/privacy" className="hover:text-white hover:underline">Privacy</a></li>
        </ul>
      </div>
    </footer>
  );
}
