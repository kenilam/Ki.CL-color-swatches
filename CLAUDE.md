# CLAUDE.md

Ki.CL-color-swatches is the Color swatches experiment, moved out of core: a GraphQL subgraph behind [Ki.CL-api](https://github.com/kenilam/Ki.CL-api), and the `color-swatches` remote that Ki.CL places on the site. Nothing here knows where: the service answers at its own root (`/api`, `/files`, `/client`, `/internal/runs`, `/internal/accounts/deleted`), and Ki.CL strips its own prefix before forwarding. The rules in `Ki.CL/CLAUDE.md` apply here too. The design is under "Pilot" in `federation-plan.md` at the root of the workspace, with its decisions in `.rederive/map.md` (D24 to D28).

## Commands

```bash
make start            # first run: copies .env.template, installs, runs the standalone page
make run              # the standalone page on PORT (3600), with this service (`yarn serve`) and the remote's watch build (`yarn build:watch`)
make run.server       # the service on COLOR_SWATCHES_SERVER_PORT (3601)
make registry.local   # this service's record in the local registry, ~/.kicl/registry, for a local api
make words            # this repo's English to the local Ki.CL-i18n at I18N_URL; words.prune a release later
make typecheck        # both workspaces
make lint
yarn workspace client run codegen   # the client's typed documents, from the service's schema
```

## Server

- `Server/color-swatch/schema.graphql`: every root field starts with `colorSwatch`, and `Server/scripts/registry.ts check` fails one that doesn't. The api checks the session, so the service reads the visitor from the access token cookie without verifying it (`Server/visitor.ts`). It stays private behind Cloud Run's invoker check, and `cloudbuild.yaml` stops a deploy that grants `allUsers`.
- A color swatch is made in steps (`Server/color-swatch/run.ts`): naming the color and choosing its scene, drawing the still, filming it with Gemini, then encoding the film with ffmpeg, which the image installs. Each step saves its result on the record before the next, so a retry starts at the first step without one. The work runs in a Cloud Tasks request to `POST /internal/runs/color-swatch` (`Server/tasks`), on this service's own queue with one attempt, since Cloud Run only gives a CPU while a request is open. Without `RUNS_QUEUE`, as locally, it runs in this process.
- The service runs one instance, so `colorSwatchUpdated` publishes in-process (`Server/color-swatch/pubsub.ts`). Every subscription starts with the record as it is now, which makes up for an update missed during a deploy or while a phone's socket was down.
- Files go in the pipeline bucket under `color-swatches/`, named after their bytes, and are served by `GET /files/:name` (`Server/storage`), with ranges, since Safari asks for a film in parts. A record keeps the file name, and the client turns it into an address relative to its own code (`Client/src/files.ts`).
- When an account is deleted, Ki.CL-identity publishes `{ userGUID, email, at }` with the attribute `event: account-deleted` to the `accounts` topic (`accounts-dev` for dev), which pushes it to `POST /internal/accounts/deleted` (`Server/accounts.ts`). That account's uploads go with their files (`Server/color-swatch/forget.ts`), so a repeated event finds nothing. A picked color has no owner and stays. Locally, identity posts the same JSON there without the Pub/Sub envelope. An event that can't be read is acknowledged and logged, so Pub/Sub doesn't retry it forever.
- Languages come from Ki.CL-i18n (`Server/language.ts`): `GET /internal/locales` for the languages a name is translated into, and `GET /internal/accept-language` for what a visitor's header means, each answer kept for 60 seconds. When it can't answer, names are in English.
- No sentence a person reads is written here. A refusal is a GraphQL error with `code` and `reason` (`busy`, `too_soon`, `limit`, `empty`, `too_large` with `size`, `type`, `color`), a failure is `REJECTED` or `UNAVAILABLE`, and the remote shows the words.
- Each step is told to Ki.CL-notifications through the `NOTIFICATIONS_TOPIC` Pub/Sub topic (`Server/notify.ts`), with its words as keys in this experiment's `color-swatches` namespace and a link relative to this unit's root, `/<id>`, which Ki.CL resolves.

## Client

- `Client/src/client`, exposed as `./client`: `ColorSwatches`, with routes relative to wherever the host places it. `client/context` works out that place from the route, and every link between its pages builds on it. The back link is what the nearest parent route's `handle.back` returns, the way React Router builds breadcrumbs.
- `Client/src/preview`, exposed as `./preview`: `Preview`, the preset's film, for wherever the host shows one. Ki.CL loads both by these names.
- Its documents are in `Client/src/operations.graphql`, typed by codegen from the service's own schema, so a change here never needs a Ki.CL-api release. Queries run through the consumer's Apollo client.
- Words: `Client/src/locales/en-US/color-swatches.json`, sent to Ki.CL-i18n by the `Words` step before each deploy, and by `make words` to the local service. The name and the one-line description are `experiment` and `description` there. Ki.CL reads both from this namespace for its cards and link previews, so those two keys are part of this unit's public contract, like its exposed modules.

## Standalone

`Client/src/standalone` is the page this repo runs on its own, at the root of `Client/index.html`, so `yarn development` and the build both land on it. The same Vite config places the other units the way Ki.CL does (`Client/src/standalone/units.ts`). `/api/client`, `/design` and `/i18n` go to the units at `KICL_API_CLIENT_URL`, `KICL_DESIGN_URL` and `KICL_I18N_URL`, and `/color-swatches` goes to this repo's own service, so the remote loads from `/color-swatches/client` and its graph answers at `/color-swatches/api`. In development `Client/src/standalone/remotes.ts` points every remote registration, the remotes' own included, at those addresses.

The page imports the remote's own source, so it updates as it's edited. `/api` is a slim api inside the dev server (`Client/src/standalone/api.ts`). It composes this service, identity and i18n from `~/.kicl/registry`, so each runs on this machine with `make registry.local` done, and `/api/session` asks identity for an anonymous session when the access token is missing. It runs none of the site api's checks, since nothing outside this machine reaches it. It only runs with an empty `KICL_API_URL`: by default `/api` goes to dev's api, and so do the API's client, the design system, the languages and `/assets`, while the page's code and this unit's own service stay on this machine. Point any of them at this machine while you work on it. Dev's api wants a Turnstile pass for a new session, so only then does the page get `TURNSTILE_SITE_KEY` and show the check. The page uses the API's client (`api/client`) for its queries, as Ki.CL does. The page's code runs from `/src`, so its files resolve to `/files`, which goes to this service. Locally the service reads the bucket with your own gcloud credentials (`gcloud auth application-default login`). `/assets` goes to core, at `KICL_CORE_URL`.
