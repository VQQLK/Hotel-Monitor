import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  collectFsa,
  type FsaProgress,
  type ShowcaseItem,
} from '../src/providers/fsa';

function item(id: string): ShowcaseItem {
  return {
    id,
    fullName: `Hotel ${id}`,
    shortName: `H${id}`,
    hotelType: { id: 1, name: 'Гостиница' },
    category: { id: 1, name: '3 звезды' },
    region: { id: 1, name: 'Москва' },
    addressList: [],
    ownerInn: '',
    ownerName: '',
    ownerOgrn: '',
    registerRecord: '',
    registerRecordDate: '',
    status: { id: 1, name: 'Действует' },
  };
}

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

const config = {
  origin: 'https://example.test',
  delayMs: 0,
  timeoutMs: 1000,
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('FSA checkpoint collection', () => {
  it('resumes from the next page without losing completed pages', async () => {
    const records = [item('1'), item('2')];

    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));

      if (url.pathname.endsWith('/showcase')) {
        const page = Number(url.searchParams.get('page'));

        return jsonResponse({
          data: page === 1 ? [records[0]] : [records[1]],
          total: 2,
        });
      }

      const id = url.pathname.split('/').slice(-2, -1)[0];

      return jsonResponse({
        summaryApartmentCount: id === '1' ? 120 : 130,
      });
    }));

    let saved: FsaProgress | undefined;

    const first = await collectFsa({
      config,
      pageSize: 1,
      hotelTypeId: 1,
      minRoomsFunnel: 100,
      maxPages: 1,
      onProgress: (progress) => {
        saved = progress;
      },
    });

    expect(first.completed).toBe(false);
    expect(saved?.nextPage).toBe(2);
    expect(saved?.hotels).toHaveLength(1);

    const checkpoint = saved!;

    const second = await collectFsa({
      config,
      pageSize: 1,
      hotelTypeId: 1,
      minRoomsFunnel: 100,
      maxPages: 1,
      startPage: checkpoint.nextPage,
      initialHotels: checkpoint.hotels,
      initialProcessedPages: checkpoint.processedPages,
      initialProcessedHotels: checkpoint.processedHotels,
    });

    expect(second.completed).toBe(true);
    expect(second.hotels).toHaveLength(2);
    expect(second.processedPages).toBe(2);
    expect(second.processedHotels).toBe(2);
  });

  it('handles a missing registry card without treating it as a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));

      if (url.pathname.endsWith('/showcase')) {
        return jsonResponse({ data: [item('404')], total: 1 });
      }

      return jsonResponse({ message: 'not found' }, 404);
    }));

    const result = await collectFsa({
      config,
      pageSize: 10,
      hotelTypeId: 1,
      minRoomsFunnel: 100,
      maxPages: 1,
    });

    expect(result.completed).toBe(true);
    expect(result.errors).toBe(0);
    expect(result.hotels).toHaveLength(0);
  });

  it('does not advance the checkpoint after an access error', async () => {
    const progress = vi.fn();

    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));

      if (url.pathname.endsWith('/showcase')) {
        return jsonResponse({ data: [item('403')], total: 1 });
      }

      return new Response('Forbidden', { status: 403 });
    }));

    const result = await collectFsa({
      config,
      pageSize: 10,
      hotelTypeId: 1,
      minRoomsFunnel: 100,
      maxPages: 1,
      onProgress: progress,
    });

    expect(result.completed).toBe(false);
    expect(result.errors).toBe(1);
    expect(progress).not.toHaveBeenCalled();
  });
});

describe('FSA restricted objects', () => {
  it('skips an object the registry forbids to read and continues', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith('/showcase')) {
        return jsonResponse({ data: [item('1'), item('2')], total: 2 });
      }
      return url.pathname.includes('/1/')
        ? jsonResponse({ status: 403, message: 'Чтение объекта с ID=1 запрещено.', code: 'EXTERNAL-APP-0004' }, 403)
        : jsonResponse({ summaryApartmentCount: 200 });
    }));

    const result = await collectFsa({ config, pageSize: 10, hotelTypeId: 1, minRoomsFunnel: 100, maxPages: 1 });

    expect(result.completed).toBe(true);
    expect(result.errors).toBe(0);
    expect(result.hotels.map((h) => h.id)).toEqual(['fsa:2']);
  });
});

describe('FSA end of list', () => {
  const run = (total: number) => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));
      return url.pathname.endsWith('/showcase')
        ? jsonResponse({ data: [], total })
        : jsonResponse({});
    }));
    return collectFsa({ config, pageSize: 500, hotelTypeId: 1, minRoomsFunnel: 100, startPage: 66, initialProcessedHotels: 995 });
  };

  it('treats an empty page near total as the end', async () => {
    const result = await run(1000);
    expect(result.completed).toBe(true);
    expect(result.errors).toBe(0);
  });

  it('keeps failing when many objects are missing', async () => {
    const result = await run(2000);
    expect(result.completed).toBe(false);
    expect(result.errors).toBe(1);
  });
});

describe('FSA tail sweep', () => {
  it('reads objects that large pages do not return', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: unknown) => {
      const url = new URL(String(input));
      if (!url.pathname.endsWith('/showcase')) return jsonResponse({ summaryApartmentCount: 200 });
      const page = url.searchParams.get('page');
      const small = url.searchParams.get('limit') === '100';
      return jsonResponse({ data: page === '1' ? (small ? [item('1'), item('2')] : [item('1')]) : [], total: 2 });
    }));

    const result = await collectFsa({ config, pageSize: 500, hotelTypeId: 1, minRoomsFunnel: 100 });

    expect(result.completed).toBe(true);
    expect(result.processedHotels).toBe(2);
    expect(result.hotels.map((h) => h.id).sort()).toEqual(['fsa:1', 'fsa:2']);
  });
});
