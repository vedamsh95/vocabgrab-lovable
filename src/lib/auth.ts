import { createAuthClient } from "better-auth/react";

export const auth = createAuthClient({
    baseURL: import.meta.env.VITE_SUPABASE_URL
        ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/auth`
        : "http://localhost:54321/functions/v1/auth",
});
