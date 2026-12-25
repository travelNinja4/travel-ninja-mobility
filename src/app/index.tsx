import { router } from "expo-router";

import Splash from "@/components/Splash";
import { useSessionStore } from "@/store/session";

// Read when leaving, not on render: the session can end while the splash is up.
// replace, not push: back shouldn't land on the splash again.
const leaveSplash = () =>
  router.replace(useSessionStore.getState().status === "signedIn" ? "/explore" : "/login");

export default function Index() {
  return <Splash onContinue={leaveSplash} />;
}
