# Northgate demo content

Demo content for developing and testing the accessible Ghost theme. Northgate Community Pantry is a fictional organization; nothing here is a claim about real people.

Exported from Ghost 6.81 on 2026-12-07. This folder is for development only and is not part of the theme package.

## What's here

- `northgate-demo.ghost.json`: a Ghost export of every post, page, tag, the author, navigation and site settings.
- `content/images/` and `content/media/`: the uploaded photos, logos, video and audio, in Ghost's own folder layout. Ghost's untouched originals of each photo (the `_o` files) are left out to keep the repo small; without them, Ghost makes its resized copies from these files, which are the same width.
- `CREDITS.md`: photo credits (also published on the demo site's "Photo credits" page).

The content:

- 7 posts, each tagged with a topic and "News".
- 9 pages: `home` (the homepage hero text), `about`, `volunteer` (landing), `accessibility` (narrow), `get-food`, `give`, `privacy`, `photo-credits`, and `every-editor-card`, the kitchen-sink page with every editor card the tests check.
- Primary and secondary navigation, logo, icon, cover image, accent color `#0057B8`, and the theme's dark-mode logo.

The staff account (Marcus Bell, `marcus@example.com`) is included without its password, so nobody can sign in as Marcus. Sign in with the account you created when you set up Ghost.

## Importing into a fresh Ghost

`npm run ghost:seed` does all of this for you (see `scripts/seed.mjs`). By hand:

1. Copy `content/images/` and `content/media/` into Ghost's content folder. From the repo root, with the theme's Docker setup:
   `docker cp demo/content/images/. accessible-theme-ghost-1:/var/lib/ghost/content/images/`
   `docker cp demo/content/media/. accessible-theme-ghost-1:/var/lib/ghost/content/media/`
2. In Ghost Admin, go to Settings → Advanced → Import/Export and import `northgate-demo.ghost.json`.
