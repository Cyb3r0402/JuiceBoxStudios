"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { uploadPresigned } from "@vercel/blob/client";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fileDetails } from "@/lib/file-details";

type Props = {
  path: string;
  maxBytes: number;
  storageReady: boolean;
  file: { bytes: number; updatedAt: string } | null;
  loadFailed: boolean;
};

/** The owner's private copy of the full game, on /admin. */
export default function FullGame({ path, maxBytes, storageReady, file, loadFailed }: Props) {
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const uploading = progress !== null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const chosen = new FormData(form).get("file");
    setMessage("");
    setError("");
    if (!(chosen instanceof File) || !chosen.size) return setError("Choose the full game's .zip file first.");
    if (!chosen.name.toLowerCase().endsWith(".zip")) return setError("The full game needs to be a .zip file.");
    if (chosen.size > maxBytes) return setError(`That file is too big. The limit is ${Math.round(maxBytes / 1e6)} MB.`);
    setProgress(0);
    try {
      await uploadPresigned(path, chosen, {
        access: "private",
        handleUploadUrl: "/api/full-game",
        contentType: "application/zip",
        multipart: true,
        onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage)),
      });
      form.reset();
      setMessage("The full game is uploaded. Only you can download it.");
      router.refresh();
    } catch (reason) {
      console.error(reason);
      setError("The upload did not finish. Check that you are still signed in, then try again.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <section aria-labelledby="full-game-title" className="flex flex-col gap-4 border border-primary/30 bg-card/40 p-6">
      <div>
        <h2 id="full-game-title" className="cinzel text-xl font-bold">Full game</h2>
        <p className="mt-1 text-sm text-muted-foreground">Private. Visitors only get the free demo, and this download works only while you are signed in.</p>
      </div>
      {!storageReady ? (
        <p className="text-sm">To turn this on, open your project in Vercel, go to Storage, create a Blob store with access set to Private, connect it to this project, and redeploy.</p>
      ) : (
        <>
          {loadFailed ? (
            <p role="alert" className="text-sm text-destructive">Could not reach the private storage. Reload the page to try again.</p>
          ) : file ? (
            <div className="flex flex-wrap items-center gap-4">
              <Button asChild><a href="/api/full-game"><Download /> Download full game</a></Button>
              <p className="text-sm text-muted-foreground">{fileDetails(file.bytes, file.updatedAt)}</p>
            </div>
          ) : (
            <p className="text-sm">No full game uploaded yet.</p>
          )}
          <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 flex-1 basis-60 flex-col gap-2 text-sm font-bold">
              {file ? "Replace with a newer version (.zip)" : "Upload the full game (.zip)"}
              <Input name="file" type="file" accept=".zip,application/zip" disabled={uploading} />
            </label>
            <Button type="submit" variant="outline" disabled={uploading}><Upload /> {uploading ? `Uploading ${progress}%` : "Upload"}</Button>
          </form>
          {uploading && <p className="text-sm text-muted-foreground">Keep this page open until the upload finishes.</p>}
        </>
      )}
      {message && <p role="status" className="text-sm text-primary">{message}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
