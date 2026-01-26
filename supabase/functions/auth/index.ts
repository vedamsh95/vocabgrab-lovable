
import { betterAuth } from "better-auth";
import { postgresAdapter } from "better-auth/adapters/postgres";
import { Pool } from "pg";

const pool = new Pool({
    connectionString: Deno.env.get("SUPABASE_DB_URL"),
});

const auth = betterAuth({
    database: postgresAdapter(pool, {
        provider: "pg",
    }),
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        github: {
            clientId: Deno.env.get("GITHUB_CLIENT_ID")!,
            clientSecret: Deno.env.get("GITHUB_CLIENT_SECRET")!,
        },
        google: {
            clientId: Deno.env.get("GOOGLE_CLIENT_ID")!,
            clientSecret: Deno.env.get("GOOGLE_CLIENT_SECRET")!,
        },
    },
    trustedOrigins: [
        "http://localhost:5173",
        "https://vocab-grab.vercel.app"
    ],
});

import { createCorsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req) => {
    // Handle CORS preflight explicitly
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: createCorsHeaders(req) });
    }

    // Let Better Auth handle the request
    // We might need to inject standard CORS headers into the response if Better Auth doesn't?
    // Usually Better Auth handles it if trustedOrigins is set. 
    // But to be safe, we can try to rely on Better Auth first.
    const response = await auth.handler(req);
    const cors = createCorsHeaders(req);

    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(cors)) {
        headers.set(key, value);
    }

    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
    });
});
