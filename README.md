# Ki.CL-color-swatches

The Color swatches experiment on [ki-cl.com](https://ki-cl.com): pick a color, or upload a picture, and get a named swatch with a photograph in that color, a looping film of it with its own sound, and a tone to play under it.

It is a GraphQL service behind Ki.CL's gateway and a federated remote that Ki.CL places on the site. It never knows where: the service answers at its own root, and the client reaches its files relative to its own code.

## Running it

```bash
make start         # first run: copies .env.template, installs, and runs the standalone page on port 3600
make run.server    # the service on port 3601
```

The service needs ffmpeg (`brew install ffmpeg`), a MongoDB database, the pipeline bucket and the model keys in `.env`. The standalone page needs a Ki.CL gateway that knows this service: `make registry.local DIR=../Ki.CL-api/.registry-local`.

## License

MIT
