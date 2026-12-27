"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fileDetails } from "@/lib/file-details";

type Props = {
  maxBytes: number;
  missingSettings: string[];
  file: { bytes: number; updatedAt: string } | null;
  loadFailed: boolean;
};

/** Uploads with XMLHttpRequest because fetch cannot report upload progress. */
function putFile(url: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("Content-Type", "application/zip");
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(Math.floor((event.loaded / event.total) * 100));
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : reject(new Error(`Cloudflare refused the file (error ${request.status}). Check the storage settings.`)));
    request.onerror = () => reject(new Error("The upload was cut off. Check your connection, and that the bucket's CORS policy allows this site."));
    request.send(file);
  });
}

/** The owner's private copy of the full game, on /admin. */
export default function FullGame({ maxBytes, missingSettings, file, loadFailed }: Props) {
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [origin, setOrigin] = useState("");
  const uploading = progress !== null;

  useEffect(() => setOrigin(window.location.origin), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const chosen = new FormData(form).get("file");
    setMessage("");
    setError("");
    if (!(chosen instanceof File) || !chosen.size) return setError("Choose the full game's .zip file first.");
    if (!chosen.name.toLowerCase().endsWith(".zip")) return setError("The full game needs to be a .zip file.");
    if (chosen.size > maxBytes) return setError(`That file is too big. The limit is ${(maxBytes / 1e9).toFixed(1)} GB.`);
    setProgress(0);
    try {
      const response = await fetch("/api/full-game", { method: "POST" });
      if (response.status === 401) throw new Error("You are signed out. Sign in again to upload.");
      if (!response.ok) throw new Error("Could not start the upload. Please try again.");
      await putFile((await response.json()).url, chosen, setProgress);
      form.reset();
      setMessage("The full game is uploaded. Only you can download it.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The upload did not finish. Please try again.");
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
      {missingSettings.length ? (
        <div className="flex flex-col gap-3 text-sm">
          <p>To turn this on, set up Cloudflare R2 storage:</p>
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            <li>In Cloudflare, open R2 and create a bucket. Leave public access off.</li>
            <li>
              In the bucket&apos;s settings, add this CORS policy so this site can upload to it:
              <pre className="mt-2 overflow-x-auto border border-white/10 bg-background p-3 text-xs">{JSON.stringify([{ AllowedOrigins: [origin], AllowedMethods: ["PUT"], AllowedHeaders: ["Content-Type"] }], null, 2)}</pre>
            </li>
            <li>Create an R2 API token with Object Read &amp; Write access to only that bucket.</li>
            <li>
              Add these settings in Vercel, then redeploy:
              <ul className="mt-1 list-disc pl-5 font-mono">{missingSettings.map((name) => <li key={name}>{name}</li>)}</ul>
            </li>
          </ol>
        </div>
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
