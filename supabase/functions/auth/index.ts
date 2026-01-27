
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

// Inline CORS helper to avoid _shared import issues
const ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "https://vocab-grab.vercel.app",
];

function getCorsHeaders(req: Request): Record<string, string> {
    const origin = req.headers.get("Origin") || req.headers.get("origin");

    if (origin && ALLOWED_ORIGINS.includes(origin)) {
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
            "Access-Control-Allow-Credentials": "true",
        };
    }

    // Block unknown origins for credentialed requests
    return {
        "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0],
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Credentials": "true",
    };
}

Deno.serve(async (req) => {
    const corsHeaders = getCorsHeaders(req);

    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response(null, {
            status: 204,
            headers: corsHeaders
        });
    }

    // Let Better Auth handle the request, then inject CORS headers
    const response = await auth.handler(req);

    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(corsHeaders)) {
        headers.set(key, value);
    }

    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
    });
});

