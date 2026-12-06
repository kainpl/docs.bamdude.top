.PHONY: install serve build clean

install:
	npm ci

# Live-reload dev server on http://localhost:4321/
serve:
	npm run dev

# Static build into ./dist/ (a broken link or anchor fails it), then the checks CI runs.
build:
	npm run build
	npm run check:site

clean:
	rm -rf dist/ .astro/
