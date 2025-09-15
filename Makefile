SHELL := /bin/bash

.PHONY: setup run build start lint format test clean

setup:
	@test -f .env || cp .env.example .env
	yarn install --frozen-lockfile || yarn install
	yarn build
	yarn migrate:up

run:
	yarn dev

build:
	yarn build

start:
	yarn start

lint:
	yarn lint

format:
	yarn format

test:
	yarn test

clean:
	rm -rf dist

.PHONY: docker-up docker-down
docker-up:
	docker compose up --build

docker-down:
	docker compose down -v
