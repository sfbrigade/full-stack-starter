import { createContext, useContext, useEffect, useState } from 'react';
import { createAuthClient } from 'better-auth/react';
import { organizationClient } from 'better-auth/client/plugins';

import { useStaticContext } from '/src/StaticContext';
import { User } from '/src/Models/User';

export const authClient = createAuthClient({
  plugins: [
    organizationClient()
  ]
});

export const adminClient = createAuthClient({
  basePath: '/api/admin',
  plugins: [
    organizationClient()
  ]
});

const { useSession } = authClient;

export const authContext = createContext();

export function useAuthContext () {
  return useContext(authContext);
}

export function AuthContextValue () {
  const staticContext = useStaticContext();
  const { data: session } = useSession();

  const [user, setUserInternal] = useState(staticContext.authContext?.user ? new User(staticContext.authContext.user) : null);
  const setUser = (data) => {
    setUserInternal(data ? new User(data) : null);
  };

  useEffect(() => {
    if (session) {
      setUser(session.user);
    }
  }, [session]);

  return {
    user,
    setUser,
  };
}
