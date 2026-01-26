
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

Deno.serve(async (req) => {
    return await auth.handler(req);
});
