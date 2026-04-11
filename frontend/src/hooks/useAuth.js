/**
 * @fileoverview useAuth hook — consumes AuthContext.
 * Kept in its own file so AuthContext.jsx only exports a component (AuthProvider),
 * satisfying Vite Fast Refresh's requirement that component files not mix
 * component and non-component exports.
 *
 * @module hooks/useAuth
 */
import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}
