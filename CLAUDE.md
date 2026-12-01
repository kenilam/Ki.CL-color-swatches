# CLAUDE.md

Ki.CL-color-swatches is the Color swatches experiment, moved out of core: a GraphQL subgraph behind [Ki.CL-api](https://github.com/kenilam/Ki.CL-api), and the `color-swatches` remote that Ki.CL places on the site. Nothing here knows where: the service answers at its own root (`/api`, `/files`, `/client`, `/internal/runs`, `/internal/accounts/deleted`), and Ki.CL strips its own prefix before forwarding. The rules in `Ki.CL/CLAUDE.md` apply here too. The design is under "Pilot" in `federation-plan.md` at the root of the workspace, with its decisions in `.rederive/map.md` (D24 to D28).

## Commands

```bash
make start            # first run: copies .env.template to .env and stops for you to fill it in; then installs and runs the page
make run              # the page on PORT, with this service (`yarn serve`) and the remote's watch build (`yarn build:watch`)
make run.server       # the service on COLOR_SWATCHES_SERVER_PORT
make words            # this repo's English to Ki.CL-i18n at KICL_I18N_URL; words.prune a release later
make typecheck        # both workspaces
make lint
yarn workspace client run codegen   # the client's typed documents, from the service's schema
```

## Environment

Every value that changes between machines or deployments comes from `.env`, and `.env.template` lists the names, each to be filled in or, where it's optional below, left empty. The dev server and the build (`Client/vite.config.ts`), the service and its scripts (`Server/environment.ts`) and `scripts/words.mjs` each read what they need, and stop at startup with `<NAME> is not set in .env` when one is missing. A build needs only `KICL_HOST_URL`. On Cloud Run the service's values are set on the service.

- `PORT` is the page's port. `COLOR_SWATCHES_SERVER_PORT` is this service's, since the page holds `PORT` locally. Cloud Run sets only `PORT`, and the service takes it there.
- `KICL_IDENTITY_URL` is Ki.CL-identity's root, dev's by default, which the page's api composes and asks for sessions.
- `PUSH_SERVICE_ACCOUNT`, optional, is the account Pub/Sub signs its pushes as. Empty, as locally, a push needs the client key like any other request.
- `KICL_CLIENT_KEY` is the key every service checks first, this one included, and the one the service sends to i18n, to its Cloud Tasks and, locally, to notifications. The deploy's `Words` step reads it from the secret named in the `_CLIENT_KEY_SECRET` substitution. The page's proxy and its own api send it as `x-client-key` on everything they forward or call, so a browser never sees it. It is the key of the environment the URLs point at.
- `KICL_HOST_URL` is the host the build reads the types of the api, the design system and i18n through, at `/api/client/@mf-types.zip`, `/design/client/@mf-types.zip` and `/i18n/client/@mf-types.zip`, since the host adds the client key and the build never holds it. Locally it's dev's, `https://dev.ki-cl.com`; the deploy passes the `_HOST_URL` substitution as a build argument, dev's or production's. The image stops when the build made no `@mf-types.zip` of its own, because the federation plugin only logs a failed type build.
- `KICL_API_URL`, `KICL_DESIGN_URL` and `KICL_I18N_URL` are the roots of the units the page places at `/api/client`, `/design` and `/i18n`. `KICL_CORE_URL` is core, for `/assets`. `KICL_COLOR_SWATCHES_URL` is this repo's own service, for `/color-swatches` and `/files`.
- `MONGODB_ATLAS_URI` and `MONGODB_DATABASE` hold the `color_swatches` collection; locally it's the same database as core. `GOOGLE_STORAGE_BUCKET_ID` is the pipeline bucket, which the service reads locally with your own gcloud credentials (`gcloud auth application-default login`).
- `KICL_I18N_URL` is also where the service asks for the language list and what a visitor's `Accept-Language` means, and where `make words` sends this repo's English. Left empty, names are in English.
- Optional: `NOTIFICATIONS_TOPIC` is the topic each step is told on. Without it a step is posted to `NOTIFICATIONS_URL`, a local notifications service, and without either it isn't told. `RUNS_QUEUE` and `RUNS_URL` are the Cloud Tasks queue that runs the work after a request answers, and the service's own URL it calls, with the client key as a header; left empty, as locally, the work runs in this process. `GRAPHQL_INTROSPECTION=true` opens the schema.
- Optional: the model keys, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `GROQ_API_KEY` with `GROQ_TEXT_MODEL`, `CLOUDFLARE_ACCOUNT_ID` with `CLOUDFLARE_API_TOKEN`, and `POLLINATIONS_API_KEY`. A provider without its key is skipped, except Pollinations, which runs without one unless `POLLINATIONS_IMAGE_ENABLED=false`. The model lists, the limits and `FFMPEG_PATH` (`GEMINI_*_MODEL`, `GEMINI_*_MODELS`, `OPENAI_VISION_MODEL`, `COLOR_SWATCH_*`) keep the defaults in code when they're empty.

## Server

- `Server/color-swatch/schema.graphql`: every root field starts with `colorSwatch`, so none clashes with another service's in the api's graph. `Server/federation.ts` adds Apollo Federation's `_service` field: `{ _service { sdl } }` on `/api` answers this schema, behind the client key, and an api composes Color swatches from it. The api checks the session, so the service reads the visitor from the access token cookie without verifying it (`Server/visitor.ts`). The service checks one thing first: every request and WebSocket upgrade must carry `x-client-key` matching `KICL_CLIENT_KEY` (`Server/client-key.ts`). Cloud Run lets anyone reach it, so the key is what keeps it closed.
- A color swatch is made in steps (`Server/color-swatch/run.ts`): naming the color and choosing its scene, drawing the still, filming it with Gemini, then encoding the film with ffmpeg, which the image installs. Each step saves its result on the record before the next, so a retry starts at the first step without one. The work runs in a Cloud Tasks request to `POST /internal/runs/color-swatch` (`Server/tasks`), on this service's own queue with one attempt, since Cloud Run only gives a CPU while a request is open. Without `RUNS_QUEUE`, as locally, it runs in this process.
- The service runs one instance, so `colorSwatchUpdated` publishes in-process (`Server/color-swatch/pubsub.ts`). Every subscription starts with the record as it is now, which makes up for an update missed during a deploy or while a phone's socket was down.
- Files go in the pipeline bucket under `color-swatches/`, named after their bytes, and are served by `GET /files/:name` (`Server/storage`), with ranges, since Safari asks for a film in parts. A record keeps the file name, and the client turns it into an address relative to its own code (`Client/src/files.ts`).
- When an account is deleted, Ki.CL-identity publishes `{ userGUID, email, at }` with the attribute `event: account-deleted` to the `accounts` topic (`accounts-dev` for dev), which pushes it to `POST /internal/accounts/deleted` (`Server/accounts.ts`). Pub/Sub can't send the client key, so that route also takes a push token signed as `PUSH_SERVICE_ACCOUNT` for the service's own address (`Server/push.ts`). That account's uploads go with their files (`Server/color-swatch/forget.ts`), so a repeated event finds nothing. A picked color has no owner and stays. Locally, identity posts the same JSON there without the Pub/Sub envelope. An event that can't be read is acknowledged and logged, so Pub/Sub doesn't retry it forever.
- Languages come from Ki.CL-i18n (`Server/language.ts`): `GET /internal/locales` for the languages a name is translated into, and `GET /internal/accept-language` for what a visitor's header means, each answer kept for 60 seconds. When it can't answer, names are in English.
- No sentence a person reads is written here. A refusal is a GraphQL error with `code` and `reason` (`busy`, `too_soon`, `limit`, `empty`, `too_large` with `size`, `type`, `color`), a failure is `REJECTED` or `UNAVAILABLE`, and the remote shows the words.
- Each step is told to Ki.CL-notifications through the `NOTIFICATIONS_TOPIC` Pub/Sub topic (`Server/notify.ts`), with its words as keys in this experiment's `color-swatches` namespace and a link relative to this unit's root, `/<id>`, which Ki.CL resolves.
- The image bundles the server with esbuild (`yarn build:server`, into `Server/dist/index.js`) and starts it with `node` alone. Starting it through `yarn serve` kept two yarn processes, tsx's CLI and esbuild running beside it, about 140 MiB in a 512 MiB container. Every server script runs from the repo root, and the server opens its files by paths from there (`Server/color-swatch/schema.graphql`, `Client/dist`, `.env`), because inside the bundle every module's `import.meta.url` is the bundle's own.

## Client

- `Client/src/client`, exposed as `./client`: `ColorSwatches`, with routes relative to wherever the host places it. `client/context` works out that place from the route, and every link between its pages builds on it. The back link is what the nearest parent route's `handle.back` returns, the way React Router builds breadcrumbs.
- `Client/src/preview`, exposed as `./preview`: `Preview`, the preset's film, for wherever the host shows one. Ki.CL loads both by these names.
- Its documents are in `Client/src/operations.graphql`, typed by codegen from the service's own schema, so a change here never needs a Ki.CL-api release. Queries run through the consumer's Apollo client.
- Words: `Client/src/locales/en-US/color-swatches.json`, sent to Ki.CL-i18n by the `Words` step before each deploy, and by `make words` to the local service. The name and the one-line description are `experiment` and `description` there. Ki.CL reads both from this namespace for its cards and link previews, so those two keys are part of this unit's public contract, like its exposed modules.

## The page

`Client` is a Vite app: `index.html` loads `src/index.tsx`, and `src` holds the page (`app.tsx`, `header/`, `session/`, `i18n.ts`) beside the remote's own parts, `client/` and `preview/`, which are all the federation config exposes. The page imports the remote's own source, so it updates as it's edited.

`vite.config.ts` places the other units the way Ki.CL does, with Vite's own proxy: `/api/client`, `/design` and `/i18n` go to `KICL_API_URL`, `KICL_DESIGN_URL` and `KICL_I18N_URL`, `/color-swatches` and `/files` to this repo's service at `KICL_COLOR_SWATCHES_URL`, and `/assets` to core at `KICL_CORE_URL`. Every proxy sends `KICL_CLIENT_KEY`, so a browser never sees it.

`/api` is the page's own api, `api.ts`, a Vite plugin beside the config. It composes this service, identity and i18n from their `KICL_<NAME>_URL`, dev's or this machine's, through Apollo Federation's `{ _service { sdl } }`, and `/api/session` asks identity for an anonymous session when the access token is missing. It runs none of the site api's checks, since nothing outside this machine reaches it. The page uses the API's client (`api/client`) for its queries, as Ki.CL does. Locally the service reads the bucket with your own gcloud credentials (`gcloud auth application-default login`).
