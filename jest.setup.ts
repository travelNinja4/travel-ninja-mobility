// expo-sqlite's localStorage polyfill needs the native SQLite module, which
// jest doesn't have. Swap it for an in-memory Web Storage so persisted stores work.
jest.mock("expo-sqlite/localStorage/install", () => {
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    key: (index) => Array.from(data.keys())[index] ?? null,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, String(value)),
    removeItem: (key) => void data.delete(key),
    clear: () => data.clear(),
  };
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
  return {};
});

// The Keychain/Keystore module is native too; an in-memory map keeps its async contract.
jest.mock("expo-secure-store", () => {
  const data = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (key: string) => data.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => void data.set(key, value)),
    deleteItemAsync: jest.fn(async (key: string) => void data.delete(key)),
  };
});
