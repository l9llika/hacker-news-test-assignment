import { Space, Typography } from "antd";
import { Link } from "react-router-dom";

export function NewsListPage() {
  return (
    <Space direction="vertical" size="middle">
      <Typography.Title level={2}>
        Последние новости
      </Typography.Title>

      <Typography.Text>
        Здесь список новостей...
      </Typography.Text>

      <Link to='/news/1'>Открыть новость</Link>
    </Space>
  );
}