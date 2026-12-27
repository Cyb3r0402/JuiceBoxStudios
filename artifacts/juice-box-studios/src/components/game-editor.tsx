"use client";

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Archive, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import type { Game } from "@/lib/games";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const emptyGame: Omit<Game, "id"> = { title: "", status: "Now Forging", description: "", image: "", videoUrl: "", gameUrl: "", accent: "primary", cta: "Play now" };
const field = "flex flex-col gap-2 text-sm font-bold";

async function send(url: string, init: RequestInit) {
  const response = await fetch(url, init);
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) throw new Error("You are signed out. Sign in again to make changes.");
  if (!response.ok) throw new Error(data.error ?? "Something went wrong. Nothing was changed.");
  return data;
}

export default function GameEditor({ children }: { children?: ReactNode }) {
  const router = useRouter();
  const [games, setGames] = useState<Game[] | null>(null);
  const [draft, setDraft] = useState<Game | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => setGames(await send("/api/games", { cache: "no-store" })), []);

  async function run(action: () => Promise<string>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setMessage(await action());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    load().catch((reason: Error) => setError(reason.message));
  }, [load]);

  function edit(game: Game | null) {
    setIsNew(!game);
    setDraft(game ?? { ...emptyGame, id: crypto.randomUUID() });
    setFile(null);
    setError("");
    setMessage("");
  }

  const update = (changes: Partial<Game>) => setDraft((current) => current && { ...current, ...changes });

  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    run(async () => {
      const image = file ? (await send("/api/media", { method: "POST", headers: { "Content-Type": file.type }, body: file })).src : draft.image;
      await send("/api/games", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...draft, image }) });
      setDraft(null);
      await load();
      return `${draft.title} is published.`;
    });
  }

  function remove(game: Game) {
    if (!confirm(`Remove ${game.title} from the site? This cannot be undone.`)) return;
    run(async () => {
      await send(`/api/games/${encodeURIComponent(game.id)}`, { method: "DELETE" });
      await load();
      return `${game.title} was removed.`;
    });
  }

  function clearUnused() {
    if (!confirm("Delete uploaded images that no game uses? This cannot be undone.")) return;
    run(async () => {
      const { removed } = await send("/api/media", { method: "DELETE" });
      return `Deleted ${removed} unused ${removed === 1 ? "image" : "images"}.`;
    });
  }

  async function leave() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <a href="/" className="text-sm font-bold uppercase tracking-widest text-primary">Juice Box Studios</a>
            <h1 className="cinzel mt-2 text-3xl font-black">Game editor</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => edit(null)} disabled={busy || !games}><Plus /> Add game</Button>
            <Button variant="outline" onClick={clearUnused} disabled={busy}><Archive /> Delete unused images</Button>
            <Button variant="ghost" onClick={leave}><LogOut /> Sign out</Button>
          </div>
        </header>

        {message && <p role="status" className="text-primary">{message}</p>}
        {error && !draft && <p role="alert" className="text-destructive">{error}</p>}
        {!games && !error && <p className="text-muted-foreground">Loading games...</p>}
        {games?.length === 0 && <p className="text-muted-foreground">No games yet. Add your first one.</p>}

        {children}

        <ul className="flex flex-col gap-4">
          {games?.map((game) => (
            <li key={game.id} className="flex flex-wrap items-center gap-5 border border-white/10 bg-card/40 p-4">
              {game.image ? <img src={game.image} alt="" className="aspect-video w-40 border border-white/10 object-cover" /> : <div className="flex aspect-video w-40 items-center justify-center border border-dashed border-white/20 text-xs text-muted-foreground">No artwork</div>}
              <div className="min-w-0 flex-1 basis-48">
                <h2 className="cinzel text-xl font-bold">{game.title}</h2>
                <p className="text-sm text-muted-foreground">{game.status}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => edit(game)} disabled={busy} aria-label={`Edit ${game.title}`}><Pencil /> Edit</Button>
                <Button size="sm" variant="destructive" onClick={() => remove(game)} disabled={busy} aria-label={`Remove ${game.title}`}><Trash2 /> Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <Dialog open={!!draft} onOpenChange={(open) => !open && !busy && setDraft(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="cinzel text-2xl">{isNew ? "Add game" : "Edit game"}</DialogTitle>
            <DialogDescription>Saving publishes the change to the site right away.</DialogDescription>
          </DialogHeader>
          {draft && (
            <form onSubmit={save} className="flex flex-col gap-4">
              <label className={field}>Title<Input required maxLength={200} value={draft.title} onChange={(event) => update({ title: event.target.value })} /></label>
              <label className={field}>Status<Input maxLength={100} value={draft.status} onChange={(event) => update({ status: event.target.value })} /></label>
              <label className={field}>Description<Textarea required rows={5} maxLength={5000} value={draft.description} onChange={(event) => update({ description: event.target.value })} /></label>
              <label className={field}>Game link<Input placeholder="https://..." value={draft.gameUrl ?? ""} onChange={(event) => update({ gameUrl: event.target.value })} /><span className="font-normal text-muted-foreground">The play button appears once this is filled in.</span></label>
              <label className={field}>Play button text<Input maxLength={100} value={draft.cta} onChange={(event) => update({ cta: event.target.value })} /></label>
              <label className={field}>Trailer link<Input placeholder="https://..." value={draft.videoUrl} onChange={(event) => update({ videoUrl: event.target.value })} /></label>
              <label className={field}>Artwork<Input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /><span className="font-normal text-muted-foreground">PNG, JPEG, WebP or GIF, up to 4 MB. Leave empty to keep the current artwork.</span></label>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setDraft(null)} disabled={busy}>Cancel</Button>
                <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save game"}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
