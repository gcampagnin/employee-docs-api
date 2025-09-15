SHELL := /bin/bash

.PHONY: setup run build start lint format test clean

setup:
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
