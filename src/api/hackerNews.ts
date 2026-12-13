import type { HackerNewsComment, HackerNewsItem, NewsItem } from "../types/hackerNews";

const API_BASE_URL = 'https://hacker-news.firebaseio.com/v0';
const NEWS_LIMIT = 100;

async function requestJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(
      `Ошибка Hacker News API: ${response.status} ${response.statusText}`,
    );
  }

  return (await response.json()) as T; 
}

async function getItem(id: number): Promise<HackerNewsItem | null> {
  return requestJson<HackerNewsItem | null>(`/item/${id}.json`);
}

function isNumberArray(value: unknown): value is number[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'number')
  );
}

function isNewsItem(item: HackerNewsItem | null ): item is NewsItem {
  return (
    item != null &&
    item.type === 'story' &&
    !item.deleted &&
    !item.dead &&
    typeof item.by === 'string' &&
    typeof item.time === 'number' &&
    typeof item.title === 'string' &&
    typeof item.score === 'number'
  );
}

function isHackerNewsComment(item: HackerNewsItem | null ): item is HackerNewsComment {
  return item?.type === 'comment';
}

async function getNewStoryIds(): Promise<number[]> {
  const ids = await requestJson<unknown>('/newstories.json');

  if (!isNumberArray(ids)) {
    throw new Error(
      'Hacker News API вернул некорректный список идентификаторов.',
    );
  }

  return ids;
}

/** загружаем 100 последних новостей
 * 1. Получаем идентификаторы
 * 2. Берем первые 100
 * 3. Загрузить элементы
 * 4. Оставить только корректные новости
 * 5. Явно отсортировать по дате
 */
export async function getLatestNews(): Promise<NewsItem[]> {
  const ids = await getNewStoryIds();
  const latestIds = ids.slice(0, NEWS_LIMIT);

  const items = await Promise.all(
    latestIds.map((id) => getItem(id)),
  );

  return items
    .filter(isNewsItem)
    .sort((firstNews, secondNews) => {
      return secondNews.time - firstNews.time;
    });
}

export async function getNewsById(id: number): Promise<NewsItem> {
  const item = await getItem(id);

  if (!isNewsItem(item)) {
    throw new Error(
      `Новость с идентификатором ${id} не найдена или недоступна.`,
    );
  }

  return item;
}

export async function getCommentsByIds(ids: number[]): Promise<HackerNewsComment[]>  {
  if (ids.length === 0) {
    return [];
  }

  const items = await Promise.all(
    ids.map((id) => getItem(id)),
  );
  
  return items.filter(isHackerNewsComment);
}