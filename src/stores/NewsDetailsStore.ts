import { makeAutoObservable, runInAction } from "mobx";
import type { NewsItem } from "../types/hackerNews";
import { getNewsById } from "../api/hackerNews";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Произошла обшибка при загрузке новости.';
}

export class NewsDetailsStore {
  news: NewsItem | null = null;

  isLoading = false;
  error: string | null = null;

  private requestVersion = 0;

  constructor() {
    makeAutoObservable(this);
  }

  async loadNews(id: number): Promise<void> {
    const currentRequestVersion = ++this.requestVersion;

    this.news = null;
    this.error = null;
    this.isLoading = true;

    try {
      const news = await getNewsById(id);

      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        this.news = news;
      });
    } catch (error) {
      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        this.error = getErrorMessage(error);
      });
    } finally {
      if (currentRequestVersion === this.requestVersion) {
        runInAction(() => {
          this.isLoading = false;
        });
      }
    }
  }

  reset(): void {
    this.requestVersion += 1;
    
    this.news = null;
    this.isLoading = false;
    this.error = null;
  }
}

export const newsDetailsStore = new NewsDetailsStore();