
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
        // 1. Verify Session
        const session = await auth.api.getSession({ headers: req.headers });
        if (!session?.user) {
            return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        const { user } = session;
        const url = new URL(req.url);

        // 2. GET Profile
        if (req.method === 'GET') {
            const result = await pool.query('SELECT * FROM profiles WHERE id = $1', [user.id]);
            return new Response(JSON.stringify(result.rows[0] || {}), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // 3. POST/PUT Profile
        if (req.method === 'POST') {
            const body = await req.json();
            const { nativeLanguage, targetLanguage, birthDate, motivation, timeCommitment } = body;

            // Upsert
            const query = `
            INSERT INTO profiles (id, native_language, target_language, birth_date, motivation, time_commitment, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, NOW())
            ON CONFLICT (id) DO UPDATE SET
                native_language = EXCLUDED.native_language,
                target_language = EXCLUDED.target_language,
                birth_date = EXCLUDED.birth_date,
                motivation = EXCLUDED.motivation,
                time_commitment = EXCLUDED.time_commitment,
                updated_at = NOW()
            RETURNING *;
        `;

            // Handle optional date safety
            const safeBirthDate = birthDate ? birthDate : null;

            const result = await pool.query(query, [
                user.id,
                nativeLanguage,
                targetLanguage,
                safeBirthDate,
                motivation,
                timeCommitment
            ]);

            return new Response(JSON.stringify(result.rows[0]), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        return new Response("Method Not Allowed", { status: 405, headers: corsHeaders });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
});
