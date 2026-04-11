/**
 * @fileoverview Convenience re-export of the useAuth hook.
 * All auth state management (session, profile fetch, role) lives exclusively
 * in ../context/AuthContext. This file exists so consumers can import from
 * hooks/useAuth without needing to know about the context module.
 *
 * Do NOT add any state logic here — adding it would split auth state across
 * two sources and cause stale reads.
 *
 * @module hooks/useAuth
 */

export { useAuth } from "../context/AuthContext";
