import DemoButtons from "@/components/demo-buttons";
import EmberScene from "@/components/ember-scene";
import GameList from "@/components/game-list";
import NewsletterForm from "@/components/newsletter-form";
import PlanetMaker from "@/components/planet-maker";
import SiteFooter from "@/components/site-footer";
import { ITCH_URL, type Demo } from "@/lib/demo";
import type { Game } from "@/lib/games";

const features = [
  { title: "Planets that never run out", text: "Every planet is generated and 60 miles across. Beach worlds, alien worlds, and a second Earth from the future." },
  { title: "From cave to city", text: "Begin with a campfire and a stone tool. Work your way up through the ages to modern streets, and then past them." },
  { title: "Cities with people in them", text: "Many styles of generated city, with cars on the roads and townspeople who look different and have things to say." },
  { title: "Magic you make yours", text: "Weighty combat, spells you can customize, and a character you design. Play it in first or third person." },
];

export default function Home({ demos, games }: { demos: Demo[]; games: Game[] }) {
  return (
    <div className="font-body bg-space text-foam">
      <header className="absolute inset-x-0 top-0 z-10 px-5 py-4 sm:px-8">
        <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-4 font-bold">
          <a href="/" className="flex items-center gap-3">
            <img src="/images/logo-mark.webp" alt="" width={44} height={44} className="size-11 rounded-xl" />
            <span className="font-title whitespace-nowrap text-lg max-[380px]:sr-only sm:text-xl">Juice Box Studios</span>
          </a>
          <div className="flex items-center gap-1 sm:gap-3">
            <a href="#games" className="inline-flex min-h-11 items-center px-2 hover:underline sm:px-3">Games</a>
            <a href="#news" className="inline-flex min-h-11 items-center px-2 hover:underline sm:px-3">News</a>
          </div>
        </nav>
      </header>

      <main>
        <section className="relative flex min-h-[max(100svh,46rem)] flex-col overflow-hidden bg-[#0b1a5c] lg:min-h-[max(100svh,50rem)]">
          <EmberScene className="absolute inset-0 size-full" />
          <div className="relative mx-auto w-full max-w-6xl px-5 pt-24 text-center sm:px-8 sm:pt-28">
            <h1 className="font-title text-[clamp(3.4rem,11vw,7rem)] leading-[0.9] [text-shadow:0_4px_0_#0b2545]">Ember to Orbit</h1>
            <p className="mx-auto mt-5 max-w-xl text-balance text-xl font-semibold leading-snug sm:text-2xl">
              A 3D open world game. Start at a campfire on the beach. End up among the stars.
            </p>
            <div className={`mt-7 flex flex-col items-center justify-center gap-3 ${demos.length > 1 ? "" : "sm:flex-row"}`}>
              <DemoButtons demos={demos} />
              <a href="#ember-to-orbit" className="inline-flex min-h-14 items-center rounded-full bg-ink/70 px-8 text-lg font-bold hover:bg-ink">See what we&apos;re building</a>
            </div>
          </div>
          <p className="absolute inset-x-0 bottom-3 px-5 text-center text-sm font-semibold text-ink">Illustration, not gameplay</p>
        </section>

        <section id="ember-to-orbit" className="scroll-mt-4 bg-linear-to-b from-[#0a5f86] via-deep to-space px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
          <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[3fr_2fr]">
            <div>
              <h2 className="font-title text-balance text-4xl leading-tight sm:text-6xl">One campfire. Endless worlds.</h2>
              <p className="mt-5 max-w-prose text-lg leading-relaxed text-foam/90">
                Ember to Orbit is our big one: a bright, sunny open world you explore with other people. We are building it now, and this is what we are aiming for.
              </p>
              <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
                {features.map((feature) => (
                  <div key={feature.title}>
                    <dt className="font-title text-2xl text-sun">{feature.title}</dt>
                    <dd className="mt-2 leading-relaxed text-foam/90">{feature.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="self-center">
              <PlanetMaker />
            </div>
          </div>

          <div className="mx-auto mt-20 max-w-6xl rounded-3xl bg-foam px-5 py-10 text-ink sm:px-12">
            <h2 className="font-title text-3xl sm:text-4xl">Where it stands</h2>
            <p className="mt-3 max-w-prose text-lg leading-relaxed">
              {demos.length
                ? "The first demo is out, and it is free. It is an early version, and it gets updated as we build. We are making the game for Windows, Mac and Linux, and early access on Steam is the plan after the demo."
                : "The first playable version is being made right now. When it is ready, the demo will be a free download on this page. We are making the game for Windows, Mac and Linux, and early access on Steam is the plan after the demo."}
            </p>
            <div className="mt-6"><DemoButtons demos={demos} details /></div>
            {ITCH_URL && <a href={ITCH_URL} target="_blank" rel="noreferrer" className="mt-5 inline-block text-lg font-bold underline underline-offset-4">Also on itch.io</a>}
          </div>
        </section>

        {games.length > 0 && (
          <section id="games" className="scroll-mt-4 px-5 py-20 sm:px-8 sm:py-24">
            <div className="mx-auto max-w-6xl">
              <h2 className="font-title text-4xl sm:text-6xl">More from the studio</h2>
              <div className="mt-12"><GameList games={games} /></div>
            </div>
          </section>
        )}

        <section id="news" className="scroll-mt-4 px-5 pb-28 pt-12 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-title text-balance text-4xl sm:text-6xl">Be there for the first ember</h2>
            <p className="mb-8 mt-4 text-balance text-lg leading-relaxed text-foam/85">
              Leave your email and we will write when there is a new demo or a new game. Nothing else, and you can leave the list whenever you like.
            </p>
            <NewsletterForm />
            <p className="mt-2 text-sm text-foam/70">We only use your email for studio news. <a href="/privacy" className="underline">How we handle it</a></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
