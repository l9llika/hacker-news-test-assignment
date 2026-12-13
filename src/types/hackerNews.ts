export type HackerNewsItemType = | 'job' | 'story' | 'comment' | 'poll' | 'pollopt';

export interface HackerNewsItem {
  id: number;
  type?: HackerNewsItemType;
  by?: string;
  time?: number;
  deleted?: boolean;
  dead?: boolean;
  parent?: number;
  kids?: number[];
  text?: string;
  title?: string;
  url?: string;
  score?: number;
  descendants?: number;
}

export interface NewsItem extends HackerNewsItem {
  type: 'story';
  by: string;
  time: number;
  title: string;
  score: number;
}

export interface HackerNewsComment extends HackerNewsItem {
  type: 'comment';
}

/** Не все поля обязательные так как API возвращает 
 * не идеально одинаковые объекты 
 * например может не быть 'url' или 'kids'
 * 
 * NewsItem описывает уже проверенную новость у которой обязательно
 * есть заголовок, автор, дата, рейтинг */