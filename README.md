# palworld-maport

Fast NestJS + Fastify API for local Palworld DataTable exports.

## What it serves

- Pals: `palId`, `name`, `description`, `icon`, `model`
- Items: `itemId`, `name`, `description`, `icon`
- PNG assets from the local `Game` folder

The API indexes the local JSON DataTables in memory at startup, so updating the exported folders updates the served data after restart or `POST /api/reload`.

## Run

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run start:prod
```

Default URL:

```txt
http://localhost:3333/api
```

## Endpoints

```txt
GET  /api/stats
POST /api/reload
GET  /api/pals
GET  /api/pals/:palId
GET  /api/items
GET  /api/items/:itemId
GET  /api/tables?search=
GET  /api/table?path=DataTable/...&search=&offset=&limit=
GET  /api/pal-cry/:palId
GET  /api/assets/*
```

`/api/pal-cry` serves each pal's cry as `audio/ogg` — pre-extracted from the game's
`AKB_Voice_PalCry.bnk` (the longest cry of each pal, i.e. the presentation scream) into
`WwiseAudio/PalCry/<PalID>.ogg`. Variants fall back to the base pal (`BOSS_Anubis` →
`Anubis`); unknown pals 404.

`/api/tables` lists every DataTable/L10N JSON found on disk (path + bytes) — new tables
dropped into the folders show up on their own after restart or `POST /api/reload`.
`/api/table` serves the rows of any of them, with case-insensitive substring search
(row name + content) and pagination. Exports outside the standard `[{Rows}]` shape come
back as `format: "raw"`. Parsed tables are cached in memory (LRU, 24 entries).

## Examples

```txt
GET /api/pals/Anubis
GET /api/items/Wood
GET /api/tables?search=passive
GET /api/table?path=DataTable/Exp/DT_PalExpTable&limit=10
GET /api/table?path=DataTable/PassiveSkill/DT_PassiveSkill_Main&search=Legend
```
