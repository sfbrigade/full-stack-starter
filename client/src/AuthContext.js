import { createContext, useContext, useEffect, useState } from 'react';
import { createAuthClient } from 'better-auth/react';

import { useStaticContext } from './StaticContext';

export const authClient = createAuthClient();
const { useSession } = authClient;

export const authContext = createContext();

export function useAuthContext () {
  return useContext(authContext);
}

export function AuthContextValue () {
  const staticContext = useStaticContext();
  const { data: session } = useSession();
  const [user, setUser] = useState(staticContext.authContext?.user);

  useEffect(() => {
    setUser(session?.user);
  }, [session?.user]);

  return {
    user,
    setUser,
  };
}
