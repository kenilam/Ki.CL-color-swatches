# Color swatches image for Cloud Run: the subgraph at /api, the runs Cloud Tasks
# calls at /internal/runs, the account deletions Pub/Sub pushes to
# /internal/accounts/deleted, the files at /files and the built remote at
# /client. The gateway, Cloud Tasks, Pub/Sub and Ki.CL's server are the only
# callers.

FROM node:24-slim

# ffmpeg re-encodes each film and cleans its sound.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /src

RUN corepack enable

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn/patches ./.yarn/patches
COPY Client/package.json ./Client/
COPY Server/package.json ./Server/

# Dev dependencies are needed: the build uses Vite and the server runs on tsx.
RUN yarn install --immutable

COPY . .

ARG KICL_HOST_URL

# The federation plugin only logs a failed type build, so a missing archive stops the image here.
RUN yarn build && test -s Client/dist/@mf-types.zip

ENV NODE_ENV=production

EXPOSE 8080

CMD ["yarn", "serve"]
