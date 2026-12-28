export type Demo = { platform: string; kind: string; url: string; bytes: number; updatedAt: string };

/** Replacing a file on the "demo" GitHub release publishes a new demo. The site needs no change. */
const RELEASE_URL = "https://github.com/Cyb3r0402/JuiceBoxStudios/releases/download/demo";

/** The full game's itch.io page. The site shows no link while this is empty, so set it only once the page is public. */
export const ITCH_URL: string = "";

const FILES = [
  { platform: "Windows", kind: "Installer", name: "ember-to-orbit-demo-setup.exe" },
  { platform: "Mac", kind: "Zip file", name: "ember-to-orbit-demo-mac.zip" },
  { platform: "Linux", kind: "Tar.gz file", name: "ember-to-orbit-demo-linux.tar.gz" },
  { platform: "Android", kind: "APK file", name: "ember-to-orbit-demo-android.apk" },
];

async function getDemo({ platform, kind, name }: (typeof FILES)[number]): Promise<Demo | null> {
  const url = `${RELEASE_URL}/${name}`;
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(5000) });
    if (response.status === 404) return null;
    // GitHub had a problem. The link itself is still right, so keep offering it without the details.
    if (!response.ok) return { platform, kind, url, bytes: 0, updatedAt: "" };
    return {
      platform,
      kind,
      url,
      bytes: Number(response.headers.get("content-length") ?? 0),
      updatedAt: response.headers.get("last-modified") ?? "",
    };
  } catch (error) {
    console.error(`Could not check for the ${platform} demo`, error);
    return null;
  }
}

/** Looks up the newest demo for each system. Leaves out the systems that have none yet. */
export async function getDemos(): Promise<Demo[]> {
  const demos = await Promise.all(FILES.map(getDemo));
  return demos.filter((demo) => demo !== null);
}
