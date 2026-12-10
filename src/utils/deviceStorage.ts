/**
 * Synchronous key-value storage for persisted stores: the browser's localStorage on web, expo-sqlite's drop-in on iOS and Android
 *
 * This file is the web version. iOS and Android resolve `deviceStorage.native.ts`
 * instead, so expo-sqlite (and its WebAssembly worker) never enters the web bundle.
 *
 * Throws on the web server, which has no `localStorage`. zustand's
 * `createJSONStorage` catches that and simply skips persisting there.
 */

export const getDeviceStorage = (): Storage => localStorage;
