import { Space, Typography } from "antd";
import { Link, useParams } from "react-router-dom";

interface NewsDetailsRouteParams {
  id: string;
}

export function NewsDetailsPage() {
  const { id } = useParams<NewsDetailsRouteParams>();

  return (
    <Space direction="vertical" size="middle">
      <Typography.Title level={2}>
        Страница новости
      </Typography.Title>

      <Typography.Text>
        ID новости: {id}
      </Typography.Text>

      <Link to="/">Вернуться к списку новостей</Link>
    </Space>
  )
}