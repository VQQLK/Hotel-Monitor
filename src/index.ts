import { runCollector } from './services/collector';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({
        status: 'ok',
        version: '0.1.0',
        min_rooms: env.MIN_ROOMS,
        hotel_type_id: env.HOTEL_TYPE_ID,
      });
    }

    if (url.pathname === '/candidates') {
      const limit = Math.min(Number(url.searchParams.get('limit') ?? 100), 500);
      const offset = Number(url.searchParams.get('offset') ?? 0);
      const { results } = await env.DB.prepare(
        'SELECT * FROM candidates WHERE rooms_count >= ? ORDER BY rooms_count DESC LIMIT ? OFFSET ?',
      )
        .bind(Number(env.MIN_ROOMS), limit, offset)
        .all();
      const countRow = await env.DB.prepare(
        'SELECT COUNT(*) as cnt FROM candidates WHERE rooms_count >= ?',
      )
        .bind(Number(env.MIN_ROOMS))
        .first<{ cnt: number }>();
      return Response.json({ total: countRow?.cnt ?? 0, limit, offset, data: results });
    }

    if (url.pathname === '/sync-status') {
      const row = await env.DB.prepare(
        'SELECT value, updated_at FROM _sync_state WHERE key = ?',
      )
        .bind('collector_progress')
        .first<{ value: string; updated_at: string }>();
      if (!row) {
        return Response.json({ status: 'not_started' });
      }
      const state = JSON.parse(row.value);
      const candidatesRow = await env.DB.prepare(
        'SELECT COUNT(*) as cnt FROM candidates WHERE rooms_count >= ?',
      )
        .bind(Number(env.MIN_ROOMS))
        .first<{ cnt: number }>();
      return Response.json({
        ...state,
        candidates_count: candidatesRow?.cnt ?? 0,
        db_updated_at: row.updated_at,
      });
    }

    if (url.pathname === '/run-collector') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed. Use POST.', { status: 405 });
      }
      const auth = request.headers.get('Authorization');
      if (auth !== `Bearer ${env.ADMIN_SECRET}`) {
        return new Response('Unauthorized', { status: 401 });
      }
      try {
        const result = await runCollector(env);
        return Response.json(result);
      } catch (e) {
        return Response.json(
          { error: e instanceof Error ? e.message : String(e) },
          { status: 500 },
        );
      }
    }

    return new Response('Hotel Monitor API v0.1.0\nEndpoints: /health, /candidates, /sync-status, /run-collector (POST)', {
      status: 200,
    });
  },

  async scheduled(event: ScheduledEvent, env: Env): Promise<void> {
    console.log('Scheduled trigger at', event.scheduledTime);
    try {
      const result = await runCollector(env);
      console.log('Collector result:', JSON.stringify(result));
    } catch (e) {
      console.error('Collector error:', e);
    }
  },
};
