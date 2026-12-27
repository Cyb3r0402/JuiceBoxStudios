import { redirect } from "next/navigation";
import FullGame from "@/components/full-game";
import GameEditor from "@/components/game-editor";
import { isOwner } from "@/lib/auth";
import { getFullGame, MAX_FULL_GAME_BYTES, missingStorageSettings } from "@/lib/full-game";
import { listSubscribers } from "@/lib/subscribers";
import { missingSettings } from "@/lib/setup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Game editor | Juice Box Studios", robots: { index: false } };

export default async function AdminPage() {
  if (missingSettings().length) redirect("/setup");
  if (!(await isOwner())) redirect("/sign-in");

  const missing = missingStorageSettings();
  let file = null;
  let loadFailed = false;
  if (!missing.length) {
    try {
      file = await getFullGame();
    } catch (error) {
      console.error("Could not look up the full game", error);
      loadFailed = true;
    }
  }

  const subscribers = await listSubscribers().catch((error) => {
    console.error("Could not count subscribers", error);
    return null;
  });

  return (
    <GameEditor>
      <section className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-card/40 p-5">
        <div>
          <h2 className="cinzel text-xl font-bold">Email list</h2>
          <p className="text-sm text-muted-foreground">
            {subscribers ? `${subscribers.length} ${subscribers.length === 1 ? "person has" : "people have"} signed up.` : "The list could not be loaded. Try again in a moment."}
          </p>
        </div>
        {!!subscribers?.length && <a href="/api/subscribers" download className="font-bold text-primary underline underline-offset-4">Download the list</a>}
      </section>
      <FullGame maxBytes={MAX_FULL_GAME_BYTES} missingSettings={missing} file={file} loadFailed={loadFailed} />
    </GameEditor>
  );
}
