import { useEffect } from 'react';
import {
  Alert,
  Button,
  Empty,
  Flex,
  Space,
  Spin,
  Typography,
} from 'antd';
import { observer } from 'mobx-react-lite';
import {
  useHistory,
  useParams,
} from 'react-router-dom';
import { newsDetailsStore } from '../stores/NewsDetailsStore';
import { formatUnixTime } from '../utils/date';
import { CommentItem } from '../components/CommentItem';

interface NewsDetailsRouteParams {
  id: string;
}

export const NewsDetailsPage = observer(
  function NewsDetailsPage() {
    const { id } = useParams<NewsDetailsRouteParams>();
    const history = useHistory();

    const newsId = Number(id);
    const isValidNewsId =
      Number.isInteger(newsId) && newsId > 0;

    useEffect(() => {
      if (isValidNewsId) {
        void newsDetailsStore.loadNews(newsId);
      } else {
        newsDetailsStore.reset();
      }

      return () => {
        newsDetailsStore.reset();
      };
    }, [isValidNewsId, newsId]);

    const handleBack = (): void => {
      history.push('/');
    };

    const handleRetry = (): void => {
      if (isValidNewsId) {
        void newsDetailsStore.loadNews(newsId);
      }
    };

    const handleRefreshComments = (): void => {
      newsDetailsStore.refreshComments();
    };

    const news = newsDetailsStore.news;

    return (
      <Flex 
        vertical
        gap="large"
        className="news-details-page"
      >
        <Button
          onClick={handleBack}
          style={{ alignSelf: 'flex-start' }}
        >
          Назад к новостям
        </Button>

        {!isValidNewsId && (
          <Alert
            type="error"
            showIcon
            message="Некорректный идентификатор новости"
            description={`Полученный идентификатор: ${id}`}
          />
        )}

        {newsDetailsStore.isLoading && (
          <Spin
            size="large"
            style={{
              alignSelf: 'center',
              marginTop: 48,
            }}
          />
        )}

        {newsDetailsStore.error && (
          <Alert
            type="error"
            showIcon
            message="Не удалось загрузить новость"
            description={newsDetailsStore.error}
            action={
              <Button
                size="small"
                onClick={handleRetry}
              >
                Повторить
              </Button>
            }
          />
        )}

        {news && (
          <>
            <Flex
              vertical
              gap="middle"
              component="article"
            >
              <Typography.Title
                level={2}
                className="news-title"
                style={{ margin: 0 }}
              >
                {news.title}
              </Typography.Title>

              <Typography.Link
                className="news-details-link"
                href={
                  news.url ??
                  `https://news.ycombinator.com/item?id=${news.id}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {news.url
                  ? 'Открыть материал'
                  : 'Открыть обсуждение на Hacker News'}
              </Typography.Link>

              <Space size={[16, 8]} wrap>
                <Typography.Text type="secondary">
                  Автор: {news.by}
                </Typography.Text>

                <Typography.Text type="secondary">
                  {formatUnixTime(news.time)}
                </Typography.Text>

                <Typography.Text type="secondary">
                  Комментариев: {news.descendants ?? 0}
                </Typography.Text>
              </Space>
            </Flex>

            <Flex vertical gap="middle">
              <Flex
                justify="space-between"
                align="center"
                wrap
                gap="middle"
              >
                <Typography.Title
                  level={3}
                  style={{ margin: 0 }}
                >
                  Комментарии
                </Typography.Title>

                <Button
                  onClick={handleRefreshComments}
                  loading={
                    newsDetailsStore.isCommentsLoading
                  }
                >
                  Обновить комментарии
                </Button>
              </Flex>

              {newsDetailsStore.commentsError && (
                <Alert
                  type="error"
                  showIcon
                  message="Не удалось загрузить комментарии"
                  description={
                    newsDetailsStore.commentsError
                  }
                  action={
                    <Button
                      size="small"
                      onClick={handleRefreshComments}
                    >
                      Повторить
                    </Button>
                  }
                />
              )}

              {newsDetailsStore.isCommentsLoading && (
                <Spin
                  style={{
                    alignSelf: 'center',
                    marginTop: 24,
                  }}
                />
              )}

              {!newsDetailsStore.isCommentsLoading &&
                !newsDetailsStore.commentsError &&
                newsDetailsStore.rootCommentIds.length ===
                  0 && (
                  <Empty description="Комментариев нет" />
                )}

              {newsDetailsStore.rootCommentIds.length >
                0 && (
                <Flex vertical gap="large">
                  {newsDetailsStore.rootCommentIds.map(
                    (commentId) => (
                      <CommentItem
                        key={commentId}
                        commentId={commentId}
                      />
                    ),
                  )}
                </Flex>
              )}
            </Flex>
          </>
        )}
      </Flex>
    );
  },
);