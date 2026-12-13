import { Layout, Typography } from "antd";
import { Redirect, Route, Switch } from "react-router-dom";
import { NewsDetailsPage } from "./pages/NewsDetailsPage";
import { NewsListPage } from "./pages/NewsListPage";

const { Content } = Layout;

export default function App() {
  return (
    <Layout className="app-layout">
      <Content className="app-content">
        <Typography.Title>Hacker News</Typography.Title>

        <Switch>
          <Route exact path="/" component={NewsListPage} />
          <Route path="/news/:id" component={NewsDetailsPage} />
        </Switch>
      </Content>
    </Layout>
  )
}
