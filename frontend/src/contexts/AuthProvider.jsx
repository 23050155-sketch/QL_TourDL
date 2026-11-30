import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import AuthContext from "@/contexts/AuthContext";
import authService from "@/services/authService";
import tokenStorage from "@/utils/tokenStorage";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    () => Boolean(tokenStorage.get())
  );

  const [sessionError, setSessionError] = useState("");

  const operationRef = useRef(0);

  const restoreSession = useCallback(async () => {
    const operation = ++operationRef.current;
    const token = tokenStorage.get();

    setSessionError("");

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const response = await authService.getMe();

      if (
        operation === operationRef.current &&
        tokenStorage.get() === token
      ) {
        setUser(response.data);
      }
    } catch (error) {
      if (operation !== operationRef.current) {
        return;
      }

      const status = error.response?.status;

      setUser(null);

      if (status === 401 || status === 403) {
        if (tokenStorage.get() === token) {
          tokenStorage.clear();
        }
      } else {
        setSessionError(
          "Không thể xác minh phiên đăng nhập. Vui lòng thử lại."
        );
      }
    } finally {
      if (operation === operationRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = tokenStorage.subscribe(() => {
      if (!tokenStorage.get()) {
        operationRef.current += 1;
        setUser(null);
        setSessionError("");
        setLoading(false);
      }
    });

    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        void restoreSession();
      }
    });

    return () => {
      cancelled = true;
      operationRef.current += 1;
      unsubscribe();
    };
  }, [restoreSession]);

  const login = async (credentials) => {
    const operation = ++operationRef.current;

    setLoading(true);
    setSessionError("");

    let issuedToken = null;

    try {
      const response = await authService.login(credentials);

      if (operation !== operationRef.current) {
        throw new Error("Phiên đăng nhập đã thay đổi");
      }

      issuedToken = response.data.access_token;

      if (!issuedToken) {
        throw new Error("Backend không trả về Access Token");
      }

      tokenStorage.set(issuedToken);

      const profile = await authService.getMe();

      if (
        operation !== operationRef.current ||
        tokenStorage.get() !== issuedToken
      ) {
        throw new Error("Phiên đăng nhập không còn hợp lệ");
      }

      setUser(profile.data);

      return profile.data;
    } catch (error) {
      if (
        issuedToken &&
        tokenStorage.get() === issuedToken
      ) {
        tokenStorage.clear();
      }

      if (operation === operationRef.current) {
        setUser(null);
      }

      throw error;
    } finally {
      if (operation === operationRef.current) {
        setLoading(false);
      }
    }
  };

  const logout = async () => {
    const token = tokenStorage.get();

    operationRef.current += 1;

    try {
      if (token) {
        await authService.logout();
      }
    } finally {
      if (tokenStorage.get() === token) {
        tokenStorage.clear();
      }
    }
  };

  const value = {
    user,
    loading,
    sessionError,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    isCustomer: user?.role === "customer",
    login,
    logout,
    restoreSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
