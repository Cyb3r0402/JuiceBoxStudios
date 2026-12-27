export type Demo = { url: string; bytes: number; updatedAt: string };

/** Replacing this file on the "demo" GitHub release publishes a new demo. The site needs no change. */
export const DEMO_URL = "https://github.com/Cyb3r0402/JuiceBoxStudios/releases/download/demo/ember-to-orbit-demo-windows.zip";

/** Looks up the newest demo, or returns null when none is published yet. */
export async function getDemo(): Promise<Demo | null> {
  try {
    const response = await fetch(DEMO_URL, { method: "HEAD", signal: AbortSignal.timeout(5000) });
    if (response.status === 404) return null;
    // GitHub had a problem. The link itself is still right, so keep offering it without the details.
    if (!response.ok) return { url: DEMO_URL, bytes: 0, updatedAt: "" };
    return {
      url: DEMO_URL,
      bytes: Number(response.headers.get("content-length") ?? 0),
      updatedAt: response.headers.get("last-modified") ?? "",
    };
  } catch (error) {
    console.error("Could not check for the demo", error);
    return null;
  }
}
