/**
 * iOS and Android version of `deviceStorage.ts`: expo-sqlite installs a
 * synchronous, SQLite-backed `localStorage` on the global object.
 */

import "expo-sqlite/localStorage/install";

export const getDeviceStorage = (): Storage => localStorage;
