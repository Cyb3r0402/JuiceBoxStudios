import { redirect } from "next/navigation";
import GameEditor from "@/components/game-editor";
import { isOwner } from "@/lib/auth";
import { missingSettings } from "@/lib/setup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Game editor | Juice Box Studios", robots: { index: false } };

export default async function AdminPage() {
  if (missingSettings().length) redirect("/setup");
  if (!(await isOwner())) redirect("/sign-in");
  return <GameEditor />;
}
