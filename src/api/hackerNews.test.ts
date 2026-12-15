import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  getCommentsByIds,
  getLatestNews,
} from './hackerNews';

function createJsonResponse(data: unknown): Response {
  return {
    ok: true,
    json: async () => data,
  } as Response;
}

describe('Hacker News API', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads no more than 100 news items and sorts them by time', async () => {
    const ids = Array.from(
      { length: 105 },
      (_, index) => index + 1,
    );

    const fetchMock = vi.mocked(fetch);

    fetchMock.mockImplementation(async (input) => {
      const url = String(input);

      if (url.endsWith('/newstories.json')) {
        return createJsonResponse(ids);
      }

      const match = url.match(/\/item\/(\d+)\.json$/);

      if (!match) {
        throw new Error(`Unexpected request: ${url}`);
      }

      const id = Number(match[1]);

      return createJsonResponse({
        id,
        type: 'story',
        by: 'test-author',
        time: id,
        title: `News ${id}`,
        score: id,
      });
    });

    const news = await getLatestNews();

    expect(news).toHaveLength(100);

    expect(news[0].id).toBe(100);
    expect(news[news.length - 1].id).toBe(1);

    expect(fetchMock).toHaveBeenCalledTimes(101);

    expect(fetchMock).not.toHaveBeenCalledWith(
      expect.stringContaining('/item/101.json'),
    );
  });

  it('does not make requests for an empty comments array', async () => {
    const fetchMock = vi.mocked(fetch);

    const comments = await getCommentsByIds([]);

    expect(comments).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});