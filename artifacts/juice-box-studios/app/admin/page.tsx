import { redirect } from "next/navigation";
import FullGame from "@/components/full-game";
import GameEditor from "@/components/game-editor";
import { isOwner } from "@/lib/auth";
import { FULL_GAME_PATH, fullGameStorageReady, getFullGame, MAX_FULL_GAME_BYTES } from "@/lib/full-game";
import { missingSettings } from "@/lib/setup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Game editor | Juice Box Studios", robots: { index: false } };

export default async function AdminPage() {
  if (missingSettings().length) redirect("/setup");
  if (!(await isOwner())) redirect("/sign-in");

  const storageReady = fullGameStorageReady();
  let file = null;
  let loadFailed = false;
  if (storageReady) {
    try {
      file = await getFullGame();
    } catch (error) {
      console.error("Could not look up the full game", error);
      loadFailed = true;
    }
  }

  return (
    <GameEditor>
      <FullGame path={FULL_GAME_PATH} maxBytes={MAX_FULL_GAME_BYTES} storageReady={storageReady} file={file} loadFailed={loadFailed} />
    </GameEditor>
  );
}
