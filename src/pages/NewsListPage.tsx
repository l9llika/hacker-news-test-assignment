import { useEffect } from "react";
import { Alert, Button, Empty, Flex, List, Spin, Typography } from "antd";
import { observer } from "mobx-react-lite";
import { newsListStore } from "../stores/NewsListStore";
import { NewsListItem } from "../components/NewsListItem";

export const NewsListPage = observer(
  function NewsListPage() {
    useEffect(() => {
      void newsListStore.loadNews();
    }, []);

    return (
      <Flex vertical gap='large'>
        <Typography.Title level={2}>
          Последние новости
        </Typography.Title>

        {newsListStore.error && (
          <Alert
            type="error"
            showIcon
            message='Не удалось загрузить новости'
            description={newsListStore.error}
            action={
              <Button
                size="small"
                onClick={() => {
                  void newsListStore.loadNews();
                }}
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