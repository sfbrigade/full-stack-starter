import { createContext, useContext, useEffect, useState } from 'react';
import { createAuthClient } from 'better-auth/react';

import { useStaticContext } from '/src/StaticContext';
import { User } from '/src/Models/User';

export const authClient = createAuthClient();
const { useSession } = authClient;

export const authContext = createContext();

export function useAuthContext () {
  return useContext(authContext);
}

export function AuthContextValue () {
  const staticContext = useStaticContext();
  const { data: session } = useSession();

  const [user, setUserInternal] = useState(staticContext.authContext?.user);
  const setUser = (data) => {
    setUserInternal(data ? new User(data) : null);
  };

  useEffect(() => {
    setUser(session?.user);
  }, [session?.user]);

  return {
    user,
    setUser,
  };
}
