import { useEffect, useState } from "react";

import Profile from "@/components/Profile";
import { useProfileStore } from "@/store/profile";
import { useSessionStore } from "@/store/session";
import { errorMessage } from "@/utils/errorMessage";

// TODO: editing details, and preferences.
export default function ProfileScreen() {
  const user = useSessionStore((state) => state.user);
  const signOut = useSessionStore((state) => state.signOut);
  const profile = useProfileStore((state) => state.profile);
  const loading = useProfileStore((state) => state.loading);
  const error = useProfileStore((state) => state.error);
  const load = useProfileStore((state) => state.load);
  const reload = useProfileStore((state) => state.reload);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logOutError, setLogOutError] = useState<string>();

  useEffect(() => {
    void load();
  }, [load]);

  const logOut = async () => {
    setLoggingOut(true);
    setLogOutError(undefined);
    try {
      // The root layout's guard then shows login.
      await signOut();
    } catch (err) {
      setLogOutError(errorMessage(err));
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <Profile
      user={user}
      profile={profile}
      loading={loading}
      error={error}
      onReload={() => void reload()}
      onLogOut={() => void logOut()}
      loggingOut={loggingOut}
      logOutError={logOutError}
    />
  );
}
