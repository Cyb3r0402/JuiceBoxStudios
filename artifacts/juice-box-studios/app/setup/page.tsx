import { missingSettings, setupEnabled } from "@/lib/setup";
import SetupForm from "./setup-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio setup | Juice Box Studios", robots: { index: false } };

export default function SetupPage() {
  const missing = [...missingSettings(), ...(setupEnabled() ? [] : ["STUDIO_SETUP_CODE (at least 20 characters)"])];
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="flex w-full max-w-md flex-col gap-5 border border-primary/30 bg-card p-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Juice Box Studios</p>
          <h1 className="cinzel mt-2 text-3xl font-black">Studio setup</h1>
        </div>
        {missing.length ? (
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <p>Setup is turned off. To turn it on, the site owner adds these environment variables in the hosting settings and redeploys:</p>
            <ul className="list-disc pl-5 font-mono text-foreground">{missing.map((name) => <li key={name}>{name}</li>)}</ul>
            <a href="/sign-in" className="text-primary">Back to sign in</a>
          </div>
        ) : (
          <SetupForm />
        )}
      </div>
    </main>
  );
}
