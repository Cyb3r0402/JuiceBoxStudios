import AgeSlider from "@/components/age-slider";
import DemoButtons from "@/components/demo-buttons";
import GameList from "@/components/game-list";
import GamePicture from "@/components/game-picture";
import NewsletterForm from "@/components/newsletter-form";
import PlanetHero from "@/components/planet-hero";
import SiteFooter from "@/components/site-footer";
import SpellMixer from "@/components/spell-mixer";
import { ITCH_URL, type Demo } from "@/lib/demo";
import type { Game } from "@/lib/games";

const section = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const heading = "font-title text-balance text-4xl leading-[1.08] sm:text-6xl";
const navLink = "inline-flex min-h-11 items-center rounded-full px-3 hover:bg-white/15 sm:px-4";

export default function Home({ demos, games }: { demos: Demo[]; games: Game[] }) {
  return (
    <div className="font-body bg-white text-ink">
      <header className="fixed inset-x-0 top-3 z-20 px-3 sm:top-5">
        <nav aria-label="Main" className="mx-auto flex max-w-3xl items-center justify-between gap-2 rounded-full bg-ink/80 p-1.5 font-semibold text-white backdrop-blur-lg">
          <a href="/" className="flex min-h-11 items-center gap-3 rounded-full pr-2">
            <img src="/images/logo-mark.webp" alt="" width={44} height={44} className="size-11 rounded-full" />
            <span className="whitespace-nowrap font-bold max-[460px]:sr-only">Juice Box Studios</span>
          </a>
          <div className="flex items-center">
            <a href="#ember-to-orbit" className={`${navLink} max-sm:hidden`}>The game</a>
            <a href="#games" className={navLink}>Games</a>
            <a href="#news" className={navLink}>News</a>
            <a href="#demo" className="ml-1 inline-flex min-h-11 items-center rounded-full bg-ember px-5 font-bold text-ink hover:bg-white">Demo</a>
          </div>
        </nav>
      </header>

      <main>
        <PlanetHero>
          <h1 className="font-title text-[clamp(2.75rem,8.4vw,7.5rem)] leading-[0.95]">Ember<br />to Orbit</h1>
          <p className="mt-5 max-w-xl text-balance text-xl font-medium leading-snug sm:text-2xl">
            An open world game with endless planets. Start at a campfire. End up among the stars.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <DemoButtons demos={demos} />
          </div>
        </PlanetHero>

        <section id="ember-to-orbit" className={`${section} scroll-mt-24 pb-24 pt-24 sm:pb-32 sm:pt-36`}>
          <h2 className={`${heading} max-w-4xl`}>Grow one town through seven ages</h2>
          <p className="mb-10 mt-5 max-w-2xl text-lg leading-relaxed text-ink/80 sm:mb-14 sm:text-xl">
            Bring wood, stone and ore to the hearth and your town moves on to the next age. This is the same beach, from the same spot. Drag to see what happens to it.
          </p>
          <AgeSlider />
          <p className="mt-4 text-ink/70">The pictures on this page are from the early version of the game we have running today.</p>
        </section>

        <section className={`${section} pb-24 sm:pb-32`}>
          <h2 className={`${heading} max-w-4xl`}>A whole planet to get lost on</h2>
          <p className="mb-10 mt-5 max-w-2xl text-lg leading-relaxed text-ink/80 sm:mb-14 sm:text-xl">
            Every planet is 60 miles across, with towns to visit, camps to raid and wardens to beat. Go on foot, on a horse, or behind the wheel.
          </p>
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
            <PictureCard name="city" alt="The player talks to someone on a city sidewalk while another person walks by" title="Cities with people in them" text="Townspeople have jobs, opinions and somewhere to be. Stop one and say hello." className="lg:col-span-2" />
            <SpellMixer />
            <PictureCard name="fight" alt="A knight faces a warden twice their size, between white columns" title="Fights with weight" text="Dodge, block, and read the swing before it lands." fullGame />
            <PictureCard name="number" alt="The player looks over a town among turquoise hills and purple mountains" title="Any number is a planet" text="Type one in and the game makes that world. This is planet 77. Give a friend the same number and they get the same place." className="lg:col-span-2" fullGame />
            <PictureCard name="character" alt="The character menu, with choices for body, face, outfit, hair, beard and colors" title="Make someone who looks like you" text="Pick a body, a face, hair, clothes and colors, then change your mind whenever you like." className="lg:col-span-2 max-sm:[&>div:first-child]:aspect-video" />
            <PictureCard name="drive" alt="A red car on a city street with glass towers and a snowy peak ahead" title="Take the wheel" text="Cars, hovercars and horses all get you there." />
            <PictureCard name="forest" alt="The player in cave furs, walking through a sunny forest of palms and tall grass" title="Step off the road" text="Forests, beaches and mountains start where the streets end. Nobody tells you which way to go." className="lg:col-span-3 lg:[&>div:first-child]:h-[32rem]" />
          </div>
        </section>

        <section id="demo" className={`${section} scroll-mt-24 pb-24 sm:pb-32`}>
          <div className="grid overflow-hidden rounded-[2rem] bg-sun lg:grid-cols-2">
            <div className="p-6 py-10 sm:p-12 lg:py-16">
              <h2 className="font-title text-balance text-4xl leading-[1.08] sm:text-5xl">{demos.length ? "Solara is free to explore" : "The free demo is almost here"}</h2>
              <p className="mt-5 max-w-prose text-lg leading-relaxed">
                The demo is one whole planet: Solara, with its beaches, cities, wardens and magic. You play it on your own. The full game adds every other planet and playing with friends. It is coming to itch.io first, then to Steam once it is finished.
              </p>
              <div className="mt-7"><DemoButtons demos={demos} details /></div>
              {demos.length > 0 && (
                <p className="mt-5 max-w-prose">This is an early version from a small studio, so your computer or phone may warn you before you open it.</p>
              )}
              {ITCH_URL && <a href={ITCH_URL} target="_blank" rel="noreferrer" className="mt-5 inline-block text-lg font-bold underline underline-offset-4">Get the full game on itch.io</a>}
            </div>
            <GamePicture name="demo" alt="Solara's city and its long beach under green mountains, seen from above" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-video size-full object-cover" />
          </div>
        </section>

        {games.length > 0 && (
          <section id="games" className="scroll-mt-10 bg-ink py-24 text-white sm:py-32">
            <div className={section}>
              <h2 className={heading}>More from the studio</h2>
              <div className="mt-10 sm:mt-14"><GameList games={games} /></div>
            </div>
          </section>
        )}

        <section id="news" className="relative isolate overflow-hidden bg-ink text-white">
          <GamePicture name="night" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-ink/70" />
          <div className="mx-auto max-w-2xl px-5 py-28 text-center sm:px-8 sm:py-40">
            <h2 className={heading}>Get there first</h2>
            <p className="mb-8 mt-5 text-balance text-lg leading-relaxed text-white/90 sm:text-xl">
              Leave your email and we will write when there is a new demo or a new game. Nothing else, and you can leave the list whenever you like.
            </p>
            <NewsletterForm />
            <p className="mt-2 text-sm text-white/85">We only use your email for studio news. <a href="/privacy" className="inline-flex min-h-11 items-center underline">How we handle it</a></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

/** The words sit under the picture, so they never cover the people or menus in it. */
function PictureCard({ name, alt, title, text, className = "", fullGame = false }: { name: string; alt: string; title: string; text: string; className?: string; fullGame?: boolean }) {
  return (
    <article className={`group flex flex-col overflow-hidden rounded-[2rem] bg-ink text-white ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-video lg:aspect-auto lg:h-96">
        <GamePicture name={name} alt={alt} sizes="(min-width: 1024px) 66vw, (min-width: 640px) 100vw, 134vw" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
      </div>
      <div className="p-6 sm:px-8 sm:py-7">
        <h3 className="font-title text-balance text-2xl">{title}</h3>
        <p className="mt-2 max-w-xl text-lg leading-snug text-white/85">{text}</p>
        {fullGame && <p className="mt-2 text-sm font-semibold text-sun">In the full game</p>}
      </div>
    </article>
  );
}
