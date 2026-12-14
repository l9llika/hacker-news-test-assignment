import { List, Space, Typography } from "antd";
import { Link } from "react-router-dom";
import type { NewsItem } from "../types/hackerNews";
import { formatUnixTime } from "../utils/date";

interface NewsListItemProps {
  news: NewsItem;
}

export function NewsListItem({ news }: NewsListItemProps) {
  return (
    <List.Item>
      <List.Item.Meta 
        title={
          <Link to={`/news/${news.id}`}>
            {news.title}
          </Link>
        }
        description={
          <Space size={[16, 4]} wrap>
            <Typography.Text type="secondary">
              Рейтинг: {news.score}
            </Typography.Text>

            <Typography.Text type="secondary">
              Автор: {news.by}
            </Typography.Text>

            <Typography.Text type="secondary">
              {formatUnixTime(news.time)}
            </Typography.Text>
          </Space>
        }
      />
    </List.Item>
  );
}