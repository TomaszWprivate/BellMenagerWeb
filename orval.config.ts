import { defineConfig } from "orval";

export default defineConfig({
  bell_manager: {
    input: {
      target: "./openapi/openapi.json",
      filters: {
        mode: "exclude",
        paths: [/\/sse$/],
      },
    },
    output: {
      mode: "tags-split",
      target: "src/api/generated",
      schemas: "src/api/generated/schemas",
      client: "react-query",
      httpClient: "axios",
      clean: true,
      override: {
        mutator: {
          path: "./src/api/mutator.ts",
          name: "customInstance",
        },
      },
    },
  },
});
