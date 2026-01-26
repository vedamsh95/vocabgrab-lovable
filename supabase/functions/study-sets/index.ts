
import { betterAuth } from "better-auth";
import { postgresAdapter } from "better-auth/adapters/postgres";
import { Pool } from "pg";
import { corsHeaders } from "../_shared/cors.ts";

const pool = new Pool({
    connectionString: Deno.env.get("SUPABASE_DB_URL"),
});

const auth = betterAuth({
    database: postgresAdapter(pool, { provider: "pg" }),
});

Deno.serve(async (req) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

    try {
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session?.user) {
            return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }
        const { user } = session;
        const url = new URL(req.url);

        // GET: List sets
        if (req.method === 'GET') {
            const result = await pool.query('SELECT * FROM study_sets WHERE user_id = $1 ORDER BY created_at DESC', [user.id]);
            return new Response(JSON.stringify(result.rows), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // POST: Create set
        if (req.method === 'POST') {
            const { title, content, visibility } = await req.json();
            const result = await pool.query(
                `INSERT INTO study_sets (user_id, title, content, visibility) VALUES ($1, $2, $3, $4) RETURNING *`,
                [user.id, title, JSON.stringify(content || {}), visibility || 'private']
            );
            return new Response(JSON.stringify(result.rows[0]), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        return new Response("Method not implemented yet", { status: 501, headers: corsHeaders });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
});
