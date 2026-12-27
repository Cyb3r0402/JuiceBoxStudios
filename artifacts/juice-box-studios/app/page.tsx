import Home from "@/app/home";
import { getDemo } from "@/lib/demo";

// How often, in seconds, the page checks for a new demo.
export const revalidate = 300;

export default async function Page() {
  return <Home demo={await getDemo()} />;
}
