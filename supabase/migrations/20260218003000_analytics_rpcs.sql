-- RPC: Get Top Searches
-- Aggregates search queries to find most popular topics.
-- leveraged RLS: Admins see all, Users see own (if policy exists).
CREATE OR REPLACE FUNCTION get_top_searches(limit_count int DEFAULT 10)
RETURNS TABLE (query text, count bigint)
LANGUAGE sql
AS $$
  SELECT
    details->>'query' as query,
    COUNT(*) as count
  FROM activity_logs
  WHERE action_type IN ('SEARCH_QUERY', 'SEARCH_SELECT')
  AND details->>'query' IS NOT NULL
  AND trim(details->>'query') != ''
  GROUP BY 1
  ORDER BY 2 DESC
  LIMIT limit_count;
$$;

-- RPC: Get Daily Activity
-- Aggregates total actions per day for the last N days.
CREATE OR REPLACE FUNCTION get_daily_activity(days int DEFAULT 7)
RETURNS TABLE (date text, count bigint) -- Returning date as text for easy frontend parsing
LANGUAGE sql
AS $$
  SELECT
    to_char(created_at, 'YYYY-MM-DD') as date,
    COUNT(*) as count
  FROM activity_logs
  WHERE created_at > (now() - (days || ' days')::interval)
  GROUP BY 1
  ORDER BY 1 ASC;
$$;
