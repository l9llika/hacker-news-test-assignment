import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  getCommentsByIds,
  getNewsById,
} from '../api/hackerNews';
import type {
  HackerNewsComment,
  NewsItem,
} from '../types/hackerNews';
import { NewsDetailsStore } from './NewsDetailsStore';

vi.mock('../api/hackerNews', () => ({
  getNewsById: vi.fn(),
  getCommentsByIds: vi.fn(),
}));

const getNewsByIdMock = vi.mocked(getNewsById);
const getCommentsByIdsMock = vi.mocked(getCommentsByIds);

const news: NewsItem = {
  id: 1,
  type: 'story',
  by: 'news-author',
  time: 100,
  title: 'Test news',
  score: 10,
  descendants: 2,
  kids: [101],
};

const rootComment: HackerNewsComment = {
  id: 101,
  type: 'comment',
  by: 'root-author',
  time: 101,
  text: 'Root comment',
  parent: 1,
  kids: [201],
};

const childComment: HackerNewsComment = {
  id: 201,
  type: 'comment',
  by: 'child-author',
  time: 201,
  text: 'Child comment',
  parent: 101,
  kids: [],
};

describe('NewsDetailsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getNewsByIdMock.mockResolvedValue(news);

    getCommentsByIdsMock.mockImplementation(
      async (ids) => {
        if (ids.length === 1 && ids[0] === 101) {
          return [rootComment];
        }

        if (ids.length === 1 && ids[0] === 201) {
          return [childComment];
        }

        return [];
      },
    );
  });

  it('loads children only after expanding and caches them', async () => {
    const store = new NewsDetailsStore();

    await store.loadNews(news.id);

    await vi.waitFor(() => {
      expect(store.rootCommentIds).toEqual([101]);
    });

    expect(getCommentsByIdsMock).toHaveBeenCalledTimes(1);
    expect(getCommentsByIdsMock).toHaveBeenCalledWith([101]);
    expect(store.commentsById.has(201)).toBe(false);

    store.toggleComment(101);

    await vi.waitFor(() => {
      expect(store.loadedParentIds.has(101)).toBe(true);
    });

    // После раскрытия загрузились непосредственные дети.
    expect(getCommentsByIdsMock).toHaveBeenCalledTimes(2);
    expect(getCommentsByIdsMock).toHaveBeenNthCalledWith(
      2,
      [201],
    );
    expect(store.commentsById.has(201)).toBe(true);

    store.toggleComment(101);
    store.toggleComment(101);

    expect(getCommentsByIdsMock).toHaveBeenCalledTimes(2);
  });

  it('resets expanded branches and reloads roots on refresh', async () => {
    const store = new NewsDetailsStore();

    await store.loadNews(news.id);

    await vi.waitFor(() => {
      expect(store.rootCommentIds).toEqual([101]);
    });

    store.toggleComment(101);

    await vi.waitFor(() => {
      expect(store.loadedParentIds.has(101)).toBe(true);
    });

    store.refreshComments();

    expect(store.expandedIds.size).toBe(0);
    expect(store.loadedParentIds.size).toBe(0);

    await vi.waitFor(() => {
      expect(store.isCommentsLoading).toBe(false);
    });

    expect(getCommentsByIdsMock).toHaveBeenCalledTimes(3);

    expect(getCommentsByIdsMock).toHaveBeenNthCalledWith(
      1,
      [101],
    );
    expect(getCommentsByIdsMock).toHaveBeenNthCalledWith(
      2,
      [201],
    );
    expect(getCommentsByIdsMock).toHaveBeenNthCalledWith(
      3,
      [101],
    );

    expect(store.rootCommentIds).toEqual([101]);
    expect(store.commentsById.has(201)).toBe(false);
  });
});