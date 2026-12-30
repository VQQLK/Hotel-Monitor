import { runCollector } from './services/collector';
import type { SourceRef } from './core/types';

function esc(s: string | null | undefined): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({
        status: 'ok',
        version: '0.2.0',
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

    if (url.pathname === '/stats') {
      const total = await env.DB.prepare(
        'SELECT COUNT(*) as cnt, COALESCE(SUM(rooms_count),0) as rooms FROM candidates WHERE rooms_count >= ?',
      )
        .bind(Number(env.MIN_ROOMS))
        .first<{ cnt: number; rooms: number }>();
      const byRegion = await env.DB.prepare(
        'SELECT region_name as name, COUNT(*) as hotels, SUM(rooms_count) as rooms FROM candidates WHERE rooms_count >= ? GROUP BY region_name ORDER BY rooms DESC LIMIT 15',
      )
        .bind(Number(env.MIN_ROOMS))
        .all();
      return Response.json({
        min_rooms: Number(env.MIN_ROOMS),
        total: total?.cnt ?? 0,
        rooms: total?.rooms ?? 0,
        by_region: byRegion.results ?? [],
      });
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

    if (url.pathname === '/top') {
      const { results } = await env.DB.prepare(
        'SELECT full_name, region_name, address, rooms_count, hotel_type_name, category_name, owner_name, operator, register_record, status_name, sources, last_updated_at FROM candidates ORDER BY rooms_count DESC LIMIT 30',
      ).all();

      const rows = (results ?? []).map((r: any) => {
        let sources = '';
        try {
          const list = typeof r.sources === 'string' ? (JSON.parse(r.sources) as SourceRef[]) : r.sources;
          sources = Array.isArray(list) ? [...new Set(list.map((s) => s.provider))].join(', ') : '';
        } catch { sources = ''; }
        return `
        <tr>
          <td class="num">${r.rooms_count}</td>
          <td><strong>${esc(r.full_name)}</strong><br><span class="meta">${esc(r.region_name)} · ${esc(r.hotel_type_name)} · ${esc(r.category_name || '—')}</span></td>
          <td class="addr">${esc(r.address)}</td>
          <td>${esc(r.owner_name)}</td>
          <td>${esc(r.operator)}</td>
          <td class="mono">${esc(r.register_record)}${sources ? `<br><span class="meta">src: ${esc(sources)}</span>` : ''}</td>
          <td class="status ${r.status_name === 'Действует' ? 'active' : ''}">${esc(r.status_name)}</td>
        </tr>`;
      }).join('');

      const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Топ-30 отелей ≥${env.MIN_ROOMS} номеров</title>
<style>
:root{color-scheme:light dark;--bg:#fafafa;--fg:#1a1a1a;--border:#e0e0e0;--accent:#0066cc;--meta:#666;--active-bg:#e6f4ea;--active-fg:#1e7e34}
@media(prefers-color-scheme:dark){:root{--bg:#121212;--fg:#e8e8e8;--border:#333;--accent:#6cb6ff;--meta:#999;--active-bg:#1b3a2a;--active-fg:#81c995}}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;background:var(--bg);color:var(--fg);padding:24px;line-height:1.5}
h1{font-size:1.4rem;margin-bottom:4px}
.subtitle{color:var(--meta);font-size:.85rem;margin-bottom:16px}
table{width:100%;border-collapse:collapse;font-size:.85rem}
th{text-align:left;padding:8px 10px;border-bottom:2px solid var(--border);white-space:nowrap;color:var(--meta);font-weight:600}
td{padding:8px 10px;border-bottom:1px solid var(--border);vertical-align:top}
tr:hover{background:rgba(127,127,127,.06)}
.num{font-variant-numeric:tabular-nums;font-weight:700;text-align:right;white-space:nowrap}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8rem;white-space:nowrap}
.meta{color:var(--meta);font-size:.78rem}
.addr{max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.status{white-space:nowrap;font-size:.8rem}
.active{background:var(--active-bg);color:var(--active-fg);border-radius:3px;padding:2px 6px}
footer{margin-top:16px;font-size:.75rem;color:var(--meta)}
@media(max-width:768px){.addr{max-width:160px}td,th{padding:6px 6px;font-size:.78rem}}
</style>
</head>
<body>
<h1>🏨 Топ-30 гостиниц России</h1>
<p class="subtitle">По номерному фонду (≥${env.MIN_ROOMS} номеров) · Источник: Единый реестр средств размещения · Обновлено: ${new Date().toISOString().slice(0, 10)}</p>
<table>
<thead><tr><th style="text-align:right">№</th><th>Название</th><th>Адрес</th><th>Собственник</th><th>Оператор</th><th>Реестр / источники</th><th>Статус</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<footer>Hotel Monitor v0.2.0 · Данные из публичного API tourism.fsa.gov.ru · Автономный сбор через Cloudflare Workers</footer>
</body>
</html>`;

      return new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (url.pathname === '/run-collector') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed. Use POST.', { status: 405 });
      }
      const auth = request.headers.get('Authorization');
      if (!env.ADMIN_SECRET || auth !== `Bearer ${env.ADMIN_SECRET}`) {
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

    return new Response('Hotel Monitor API v0.2.0\nEndpoints: /health, /candidates, /stats, /sync-status, /top, /run-collector (POST)', {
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
