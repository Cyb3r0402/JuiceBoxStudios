import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ITCH_URL, type Demo } from "@/lib/demo";
import { fileDetails } from "@/lib/file-details";

export default function DemoDownload({ demos }: { demos: Demo[] }) {
  return (
    <section id="demo" className="relative scroll-mt-20 py-24">
      <div className="container mx-auto px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 rounded-sm border border-accent/30 bg-card/60 px-6 py-16 text-center">
          <p className="font-bold uppercase tracking-widest text-accent">{demos.length ? "Free demo" : "Free demo coming soon"}</p>
          <h2 className="cinzel text-4xl font-black uppercase tracking-tight md:text-6xl">Ember to Orbit</h2>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Our open world game in the making takes you from the first campfire to the stars: sunny beaches, living cities and alien worlds, on planets that never run out. The demo is free, and it keeps growing as we build.
          </p>
          {demos.length ? (
            <ul className="flex flex-wrap justify-center gap-6">
              {demos.map((demo) => (
                <li key={demo.platform} className="flex max-w-64 flex-col items-center gap-3">
                  <Button asChild size="lg" className="cinzel h-14 bg-accent px-8 text-base font-bold uppercase tracking-wider text-accent-foreground hover:bg-accent/90">
                    <a href={demo.url} aria-label={`Download the free demo for ${demo.platform}`}><Download /> {demo.platform}</a>
                  </Button>
                  <p className="text-sm text-muted-foreground">{[demo.kind, fileDetails(demo.bytes, demo.updatedAt)].filter(Boolean).join(", ")}</p>
                </li>
              ))}
            </ul>
          ) : (
            <Button asChild size="lg" variant="outline" className="cinzel h-14 px-8 text-base font-bold uppercase tracking-wider">
              <a href="#join">Tell me when it&apos;s ready</a>
            </Button>
          )}
          {ITCH_URL && (
            <a href={ITCH_URL} target="_blank" rel="noreferrer" className="font-bold text-accent underline underline-offset-4 hover:text-accent/80">Also on itch.io</a>
          )}
        </div>
      </div>
    </section>
  );
}
