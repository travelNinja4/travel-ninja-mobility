import { router } from "expo-router";

import Splash from "@/components/Splash";

export default function Index() {
  // replace, not push: back from login shouldn't land on the splash again.
  return <Splash onContinue={() => router.replace("/login")} />;
}
