import { defineConfig, mergeConfig } from "vite";
import path from "path";
import appConfig from "./vite.config";

// The real app, with only the identity module replaced. This is a separate
// config so that the fake can never end up in a deployed build.
export default mergeConfig(
  appConfig,
  defineConfig({
    resolve: {
      // An array, because only then is it matched before the app's "@" alias.
      alias: [
        {
          find: "@/lib/identity",
          replacement: path.resolve(__dirname, "./tests/fake-identity.tsx"),
        },
      ],
    },
    build: { outDir: "dist-test" },
  })
);
