# Ki.CL-color-swatches

The Color swatches experiment on [ki-cl.com](https://ki-cl.com): pick a color, or upload a picture, and get a named swatch with a photograph in that color, a looping film of it with its own sound, and a tone to play under it.

It is a GraphQL service behind Ki.CL's gateway and a federated remote that Ki.CL places on the site. It never knows where: the service answers at its own root, and the client reaches its files relative to its own code. When an account is deleted, an event from Ki.CL-identity removes that account's uploads and their files.

## Running it

```bash
make start         # first run: copies .env.template, installs, and runs the standalone page on port 3600
make run.server    # the service on port 3601
```

The service needs ffmpeg (`brew install ffmpeg`), a MongoDB database, the pipeline bucket and the model keys in `.env`. The standalone page needs a Ki.CL gateway that knows this service: `make registry.local` writes its record to the local registry, `~/.kicl/registry`, which a local gateway reads.

## Release

A merge into `develop` runs `cloudbuild.yaml` on the `ki-cl-color-swatches-develop` trigger, which deploys `ki-cl-color-swatches-dev`. The Release workflow fast-forwards `main` to `develop`, and `ki-cl-color-swatches-main` deploys `ki-cl-color-swatches`. Each build checks the schema against the other services in the registry (`Check`), stops if the service lets anyone invoke it (`Private`), sends its English (`Words`), deploys, then publishes its record and schema to the registry (`Publish`).

GitHub hasn't registered the Release workflow in this repo yet, so until it does, `main` moves with `git push origin origin/develop:main`.

The `Words` step runs `scripts/words.mjs`, which sends `Client/src/locales` to Ki.CL-i18n before the deploy. Dev's Ki.CL-i18n translates what's new at once, and production's copies dev's translations, so a change reaches dev first. A failed send doesn't stop the deploy, and the nightly run fills in what's missing. Locally, `make words` sends the same files to `I18N_URL` in `.env`, and `make words.prune` removes keys a release after the code stops reading them.

## License

MIT
