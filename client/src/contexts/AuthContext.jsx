import { useEffect, useMemo, useState } from "react";
import { getAuthHeaders, http } from "../api/http";
import { AuthContext } from "./auth-context";
import { supabase } from "../lib/supabase";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async (accessToken) => {
    const headers = accessToken
      ? { Authorization: `Bearer ${accessToken}` }
      : await getAuthHeaders();

    const response = await http.get("/auth/me", { headers });
    return response.data.user;
  };

  useEffect(() => {
    let active = true;

    const syncCurrentUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const nextUser = await fetchCurrentUser(session.access_token);
        if (active) {
          setUser(nextUser);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    syncCurrentUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) {
        return;
      }

      if (!session) {
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);

      window.setTimeout(() => {
        fetchCurrentUser(session.access_token)
          .then((nextUser) => {
            if (active) {
              setUser(nextUser);
            }
          })
          .catch(() => {
            if (active) {
              setUser(null);
            }
          })
          .finally(() => {
            if (active) {
              setLoading(false);
            }
          });
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      async login(values) {
        const { error } = await supabase.auth.signInWithPassword({
          email: values.email,
          password: values.password,
        });

        if (error) {
          throw error;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.access_token) {
          throw new Error("Login succeeded but no session was returned.");
        }

        const nextUser = await fetchCurrentUser(session.access_token);
        setUser(nextUser);
        return { user: nextUser };
      },
      async signup(values) {
        const { data, error } = await supabase.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            data: {
              username: values.username,
            },
          },
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          const response = await http.post(
            "/auth/sync",
            {},
            {
              headers: {
                Authorization: `Bearer ${data.session.access_token}`,
              },
            },
          );
          setUser(response.data.user);
          return response.data;
        }

        return {
          pendingConfirmation: true,
          message: "Check your email to confirm your account, then log in.",
        };
      },
      async updateProfile(values) {
        const response = await http.patch("/auth/me", values);
        setUser(response.data.user);
        return response.data.user;
      },
      async logout() {
        await supabase.auth.signOut();
        setUser(null);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
