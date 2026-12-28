import { missingSettings, setupEnabled } from "@/lib/setup";
import SetupForm from "./setup-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Studio setup | Juice Box Studios", robots: { index: false } };

export default function SetupPage() {
  const missing = [...missingSettings(), ...(setupEnabled() ? [] : ["STUDIO_SETUP_CODE (at least 20 characters)"])];
  return (
    <main className="studio flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-[2rem] bg-card p-6 sm:p-8">
        <div>
          <p className="font-bold text-sun">Juice Box Studios</p>
          <h1 className="font-title mt-2 text-2xl">Studio setup</h1>
        </div>
        {missing.length ? (
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <p>Setup is turned off. To turn it on, the site owner adds these environment variables in the hosting settings and redeploys:</p>
            <ul className="list-disc pl-5 font-mono text-foreground">{missing.map((name) => <li key={name}>{name}</li>)}</ul>
            <a href="/sign-in" className="inline-flex min-h-11 items-center text-base text-primary underline underline-offset-4">Back to sign in</a>
          </div>
        ) : (
          <SetupForm />
        )}
      </div>
    </main>
  );
}
