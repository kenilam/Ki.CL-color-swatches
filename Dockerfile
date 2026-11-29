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
COPY Client/package.json ./Client/
COPY Server/package.json ./Server/
COPY Standalone/package.json ./Standalone/

# Dev dependencies are needed: the build uses Vite and the server runs on tsx.
RUN yarn install --immutable

COPY . .

RUN yarn build

ENV NODE_ENV=production

EXPOSE 8080

CMD ["yarn", "tsx", "--tsconfig", "Server/tsconfig.json", "Server/index.ts"]
