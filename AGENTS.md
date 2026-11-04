# API

The API is adhering to the OpenAPI spec.
Schemas here (src/api/generated) are managed by Orval.
Sync the spec when necessary with `npm run generate:api:full`.
`npm install`, `npm run dev`, and `npm run build` run `generate:api` automatically via postinstall / predev / prebuild.
