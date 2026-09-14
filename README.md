## API Specification Synchronization

After API changes, sync the spec and generated schemas/mutators with

```bash
npm run generate:api:full`
```

`bell_manager_server` must be running on port `8000`.

If server cannot be run but the OpenAPI spec has been updated manually (not recommended!),
use

```bash
npm run generate:api
```
