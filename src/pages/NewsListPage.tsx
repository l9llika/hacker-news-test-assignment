import { useEffect } from "react";
import { Alert, Button, Empty, Flex, List, Spin, Typography } from "antd";
import { observer } from "mobx-react-lite";
import { NewsListItem } from "../components/NewsListItem";
import { newsListStore } from "../stores/NewsListStore";

const NEWS_REFRESH_INTERVAL_MS = 60000;

export const NewsListPage = observer(
  function NewsListPage() {
    useEffect(() => {
      void newsListStore.loadNews();

      const intervalId = window.setInterval(() => {
        void newsListStore.loadNews();
      }, NEWS_REFRESH_INTERVAL_MS);

      return () => {
        window.clearInterval(intervalId);
      }
    }, []);

    const handleRefresh = (): void => {
      void newsListStore.loadNews();
    };

    return (
      <Flex vertical gap="large">
        <Flex
          justify="space-between"
          align="center"
          wrap
          gap="middle"
        >
          <Typography.Title level={2} style={{ margin: 0 }}>
            Последние новости
          </Typography.Title>

          <Button
            type="primary"
            onClick={handleRefresh}
            loading={newsListStore.isRefreshing}
            disabled={newsListStore.isInitialLoading}
          >
            {newsListStore.isRefreshing
              ? 'Обновление…'
              : 'Обновить'}
          </Button>
        </Flex>

        {newsListStore.error && (
          <Alert
            type="error"
            showIcon
            message='Не удалось загрузить новости'
            description={newsListStore.error}
            action={
              <Button
                size="small"
                onClick={handleRefresh}
              >
                Повторить
              </Button>
            }
          />
        )}

        {newsListStore.isInitialLoading && (
          <Spin
            size="large"
            style={{
              alignSelf: 'center',
              marginTop: 48,
            }}
          />
        )}

        {!newsListStore.isInitialLoading &&
          newsListStore.items.length === 0 &&
          !newsListStore.error && (
            <Empty description="Новости не найдены" />
        )}

        {newsListStore.items.length > 0 && (
          <List
            rowKey="id"
            dataSource={newsListStore.items}
            renderItem={(news) => (
              <NewsListItem news={news} />
            )}
          />
        )}
      </Flex>
    );
  },
);