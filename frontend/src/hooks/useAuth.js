import { useContext } from "react";
import AuthContext from "@/contexts/AuthContext";

function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth phải nằm trong AuthProvider");
  }

  return context;
}

export default useAuth;
