import { redirect } from "next/navigation";
import GameEditor from "@/components/game-editor";
import { isOwner } from "@/lib/auth";
import { listSubscribers } from "@/lib/subscribers";
import { missingSettings } from "@/lib/setup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Game editor | Juice Box Studios", robots: { index: false } };

export default async function AdminPage() {
  if (missingSettings().length) redirect("/setup");
  if (!(await isOwner())) redirect("/sign-in");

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
    </GameEditor>
  );
}
