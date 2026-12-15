import { makeAutoObservable, runInAction } from "mobx";
import type { NewsItem, HackerNewsComment } from "../types/hackerNews";
import { getNewsById, getCommentsByIds } from "../api/hackerNews";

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

  commentsById = new Map<number, HackerNewsComment>();

  rootCommentIds: number[] = [];

  isCommentsLoading = false;
  commentsError: string | null = null;

  expandedIds = new Set<number>();
  loadedParentIds = new Set<number>();
  loadingChildrenIds = new Set<number>();
  childrenErrors = new Map<number, string>();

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

      void this.loadRootComments(
        news.kids ?? [],
        currentRequestVersion,
      );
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

  refreshComments(): void {
    const news = this.news;

    if (!news || this.isCommentsLoading) {
      return;
    }

    const currentRequestVersion = ++this.requestVersion;

    void this.loadRootComments(
      news.kids ?? [],
      currentRequestVersion,
    );
  }

  toggleComment(commentId: number): void {
    const comment = this.commentsById.get(commentId);
    
    if (!comment || !comment.kids?.length) {
      return;
    }

    if (this.expandedIds.has(commentId)) {
      this.expandedIds.delete(commentId);
      return;
    }

    this.expandedIds.add(commentId);

    if (!this.loadedParentIds.has(commentId)) {
      void this.loadChildren(commentId);
    }
  }

  async loadChildren(commentId: number): Promise<void> {
    if (
      this.loadingChildrenIds.has(commentId) ||
      this.loadedParentIds.has(commentId)
    ) {
      return;
    }

    const comment = this.commentsById.get(commentId);
    const childIds = comment?.kids ?? [];

    if (!comment || childIds.length === 0) {
      return;
    }

    const currentRequestVersion = this.requestVersion;

    this.loadingChildrenIds.add(commentId);
    this.childrenErrors.delete(commentId);

    try {
      const children = await getCommentsByIds(childIds);

      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        children.forEach((child) => {
          this.commentsById.set(child.id, child);
        });

        this.loadedParentIds.add(commentId);
      });
    } catch (error) {
      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        this.childrenErrors.set(
          commentId,
          getErrorMessage(error),
        );
      });
    } finally {
      if (currentRequestVersion === this.requestVersion) {
        runInAction(() => {
          this.loadingChildrenIds.delete(commentId);
        });
      }
    }
  }

  private async loadRootComments(
    rootIds: number[],
    currentRequestVersion: number,
  ): Promise<void> {
    this.clearComments();
    this.isCommentsLoading = true;

    try {
      const comments = await getCommentsByIds(rootIds);

      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        comments.forEach((comment) => {
          this.commentsById.set(comment.id, comment);
        });

        this.rootCommentIds = comments.map(
          (comment) => comment.id,
        );
      });
    } catch (error) {
      if (currentRequestVersion !== this.requestVersion) {
        return;
      }

      runInAction(() => {
        this.commentsError = getErrorMessage(error);
      });
    } finally {
      if (currentRequestVersion === this.requestVersion) {
        runInAction(() => {
          this.isCommentsLoading = false;
        });
      }
    }
  }

  private clearComments(): void {
    this.commentsById.clear();
    this.rootCommentIds = [];

    this.expandedIds.clear();
    this.loadedParentIds.clear();
    this.loadingChildrenIds.clear();
    this.childrenErrors.clear();

    this.commentsError = null;
  }

  reset(): void {
    this.requestVersion += 1;

    this.news = null;
    this.isLoading = false;
    this.error = null;

    this.isCommentsLoading = false;
    this.clearComments();
  }
}

export const newsDetailsStore = new NewsDetailsStore();