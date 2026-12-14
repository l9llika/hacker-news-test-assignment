import { makeAutoObservable, runInAction } from "mobx";
import { getLatestNews } from "../api/hackerNews";
import type { NewsItem } from "../types/hackerNews";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Произошла неизвестная ошибка при загрузке новостей.';
}

export class NewsListStore {
  items: NewsItem[] = [];

  isInitialLoading = false;
  isRefreshing = false;

  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  async loadNews(): Promise<void> {
    if (this.isInitialLoading || this.isRefreshing) {
      return;
    }

    const hasItems = this.items.length > 0;

    if (hasItems) {
      this.isRefreshing = true;
    } else {
      this.isInitialLoading = true;
    }

    this.error = null;

    try {
      const items = await getLatestNews();

      runInAction(() => {
        this.items = items;
      });
    } catch (error) {
      runInAction(() => {
        this.error = getErrorMessage(error);
      });
    } finally {
      runInAction(() => {
        this.isInitialLoading = false;
        this.isRefreshing = false;
      });
    }
  }
}

export const newsListStore = new NewsListStore();