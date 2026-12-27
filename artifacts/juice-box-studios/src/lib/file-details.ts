/** For example "412 MB, updated December 27, 2026". Leaves out anything unknown. */
export function fileDetails(bytes: number, updatedAt: string) {
  const size = bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes > 0 ? `${Math.max(1, Math.round(bytes / 1e6))} MB` : "";
  const date = new Date(updatedAt);
  // A fixed time zone keeps the server and the browser showing the same date.
  const updated = Number.isNaN(date.getTime()) ? "" : `updated ${date.toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}`;
  return [size, updated].filter(Boolean).join(", ");
}
