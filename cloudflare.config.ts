import { bindings, defineConfig, triggers } from "cf/config";
import { instanceSpotifyClientId } from "./src/lib/instance.ts";

export default defineConfig(({ isPreview }) => ({
  accountId: "c4f87d7982b0647922d4218e021a30c1",
  worker: {
    name: "spotistats-personal-20261103",
    compatibilityDate: "2026-04-24",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "src/server/index.ts",
    observability: {
      enabled: true,
    },
    workersDev: true,
    // Pull request previews get their own versioned `workers.dev` URL.
    previewUrls: false,
    // Worker Previews reject the `triggers` field, so the scheduled sync and the
    // queue consumer exist only on the production Worker. A preview still gets
    // the queue producer binding below, so uploads from it keep working.
    triggers: isPreview
      ? []
      : [
          triggers.scheduled({
            schedule: "*/15 * * * *",
          }),
          triggers.queue({
            maxBatchSize: 10,
            maxBatchTimeout: 30,
            name: "spotistats-personal-20261103-sync",
          }),
        ],
    env: {
      VITE_SPOTIFY_CLIENT_ID: bindings.text(instanceSpotifyClientId),
      VITE_SITE_URL: bindings.text("https://spotistats.kainan214.workers.dev"),
      VITE_POSTHOG_KEY: bindings.text(""),
      SPOTIFY_TOKEN_ENCRYPTION_KEY: bindings.secret(),
      SPOTIFY_CLIENT_SECRET: bindings.secret(),
      DB: bindings.d1({
        name: "spotistats-personal-20261103-db",
        id: "b2291daf-9276-40a5-8b70-c966e0f4c71a",
      }),
      SPOTIFY_SYNC_QUEUE: bindings.queue({
        name: "spotistats-personal-20261103-sync",
      }),
    },
  },
}));
