/**
 * Window width that is safe to read during web server rendering and hydration
 *
 * The web build is server-rendered (`web.output: "server"`), and the server
 * has no window. Reading `useWindowDimensions()` there gives a different width
 * than the browser, so layouts that branch on width fail to hydrate.
 *
 * `useSyncExternalStore` solves this: the server and the hydration pass both
 * use SERVER_WIDTH, then React re-renders with the real width straight after.
 * Native apps never hydrate, so they always get the real width.
 */

import { useSyncExternalStore } from "react";
import { Dimensions } from "react-native";

/** Mobile-first: what the server renders, before the real width is known. */
export const SERVER_WIDTH = 390;

const subscribe = (onChange: () => void) => {
  const subscription = Dimensions.addEventListener("change", onChange);
  return () => subscription.remove();
};

const getWidth = () => Dimensions.get("window").width;
const getServerWidth = () => SERVER_WIDTH;

export const useWindowWidth = (): number =>
  useSyncExternalStore(subscribe, getWidth, getServerWidth);
