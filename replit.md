# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

### Game editor (`artifacts/juice-box-studios`)

The editor is at `/admin`. Set these in the hosting settings (never in the repo), then open `/setup` once:

- `DATABASE_URL` — Postgres connection string
- `BETTER_AUTH_SECRET` — long random value that signs sessions
- `STUDIO_SETUP_CODE` — random value of at least 20 characters. `/setup` asks for it before it creates the tables and the owner's password. Remove it afterwards to turn `/setup` off, and set a new one to reset a forgotten password.

Until setup has run, the site shows the games in `src/lib/games.ts`.

## Game downloads

- **Free demo:** the homepage links to `ember-to-orbit-demo-setup.exe` (Windows), `ember-to-orbit-demo-mac.zip`, `ember-to-orbit-demo-linux.tar.gz` and `ember-to-orbit-demo-android.apk` on this repo's `demo` GitHub release. To publish a new version, replace the files. Each button appears once its file exists, and sizes and dates catch up within about 10 minutes.
- **itch.io:** set `ITCH_URL` in `src/lib/demo.ts` to the full game's page to show a "Get the full game on itch.io" link. It is hidden while empty, so set it only once the page is public.
- **Full game:** not on this site. It is on itch.io. This repo is public, so never put the full game in a commit, a release or a workflow artifact.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Website (artifacts/juice-box-studios)

- Contact address and social links: `src/lib/site.ts`. A link with an empty `url` stays hidden.
- Games with a game link show as playable on the homepage. Games without one show under "On the drawing board".
- Tag ad links with `?utm_source=reddit&utm_campaign=launch`. The tags are saved with each signup; the list downloads from `/admin`.
- Say only what is true of the games today, and label art that is not gameplay.
- Ember to Orbit text for planets, ages and spells: `src/lib/ember.ts`. It copies the game's own wording, so update it when the game changes.
- Game pictures: `public/images/ember`. Each has `name.webp` (1920x1080) and `name-small.webp` (960x540); the six planets also have `name-thumb.webp` (224x140). `age-0` to `age-6` show one town from one camera spot.

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
