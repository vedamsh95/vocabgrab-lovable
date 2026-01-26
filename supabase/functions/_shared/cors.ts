
export const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export const createCorsHeaders = (req: Request) => {
    const origin = req.headers.get('origin');
    const allowedOrigins = [
        "http://localhost:5173",
        "https://vocab-grab.vercel.app",
        "https://dckjbixuvxtldmekndnk.supabase.co"
    ];

    // Check if origin is allowed (or if no origin/same-origin)
    if (origin && allowedOrigins.includes(origin)) {
        return {
            'Access-Control-Allow-Origin': origin,
            'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
            'Access-Control-Allow-Credentials': 'true',
        };
    }

    // Fallback for non-credentialed public access (if any) or block
    return corsHeaders;
};
