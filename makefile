# A value from .env, read when a target needs it.
env = $(or $(shell grep -E '^$(1)=' .env 2>/dev/null | cut -d= -f2-),$(error $(1) is not set in .env))

build:
	@echo ⌛ building...
	yarn run build
	@echo done

install:
	@echo ⌛ installing...
	yarn
	@echo done

lint:
	@echo ⌛ linting...
	yarn run lint
	@echo done

# Whatever already holds a port is stopped first.
run:
	@scripts/free-port.sh $(call env,PORT)
	@scripts/free-port.sh $(call env,COLOR_SWATCHES_SERVER_PORT)
	@echo ⌛ running development...
	yarn run types; yarn run serve & yarn run build:watch & yarn run development

run.production:
	@scripts/free-port.sh $(call env,PORT)
	@echo ⌛ running production...
	yarn run build && NODE_ENV=production yarn run serve

run.server:
	@echo ⌛ running the server...
	yarn run serve

start:
	@echo ⌛ starting...
	@test -f .env || { cp .env.template .env; echo "Fill in every value in .env, then run make start again."; exit 1; }
	yarn install
	@$(MAKE) run

typecheck:
	@echo ⌛ type checking...
	yarn run typecheck
	@echo done

types:
	@echo ⌛ fetching remote types...
	yarn run types
	@echo done

# This service's record for a local gateway, in the registry folder outside every repo that the gateway reads.
registry.local:
	@mkdir -p $(call env,REGISTRY)/services
	@yarn run registry record $(call env,KICL_COLOR_SWATCHES_URL)/api > $(call env,REGISTRY)/services/color-swatches.json
	@echo "wrote $(call env,REGISTRY)/services/color-swatches.json"

# make examples HEXES="#FFFFFF #000000" makes up to five ready picked colors the
# examples every visitor sees first. MONGODB_DATABASE picks the database.
examples:
	@yarn run script examples $(foreach hex,$(HEXES),'$(hex)')

# make refilm IDS="<id> <id>" makes those color swatches' films again, with
# their own sound; without IDS, every ready one. Each is one more paid film.
refilm:
	@yarn run script refilm $(IDS)

# make resound IDS="<id> <id>" cleans those films' sound again with the current
# settings, from Gemini's original, and keeps the picture. Nothing is paid for.
resound:
	@yarn run script resound $(IDS)

# This repo's English, sent to KICL_I18N_URL in .env the way each deploy's Words step sends it. A release later, words.prune also removes the keys the files no longer have.
words:
	@node --env-file-if-exists=.env scripts/words.mjs Client/src/locales

words.prune:
	@node --env-file-if-exists=.env scripts/words.mjs Client/src/locales prune
