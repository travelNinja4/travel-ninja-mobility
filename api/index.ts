/**
 * Vercel entry point for the web app: vercel.json sends every request that isn't a
 * static file here, and Expo's server renders the page or runs the API route.
 *
 * Not an Expo Router route; those live in `src/app/`. Vercel requires this location.
 * https://docs.expo.dev/router/web/server-runtime/#vercel
 */

// CommonJS, as in Expo's guide: Vercel runs this file directly in Node.
/* eslint-disable @typescript-eslint/no-require-imports */

// Provided by Node; this project doesn't load Node's types. `var` because `let` would
// clash with Node's own declaration wherever those types are loaded.
// eslint-disable-next-line no-var
declare var __dirname: string;

const { createRequestHandler } = require("expo-server/adapter/vercel");

module.exports = createRequestHandler({
  build: require("path").join(__dirname, "../dist/server"),
});
