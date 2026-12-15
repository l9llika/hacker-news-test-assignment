import { Alert, Button, Flex, Space, Spin, Typography } from 'antd';
import { observer } from 'mobx-react-lite';
import { newsDetailsStore } from '../stores/NewsDetailsStore';
import { formatUnixTime } from '../utils/date';

interface CommentItemProps {
  commentId: number;
}

function getCommentPlainText(html: string): string {
  const htmlWithLineBreaks = html
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const parsedDocument = new DOMParser().parseFromString(
    htmlWithLineBreaks,
    'text/html',
  );

  return (
    parsedDocument.body.textContent ?? ''
  ).trim();
}

export const CommentItem = observer(
  function CommentItem({
    commentId,
  }: CommentItemProps) {
    const comment =
      newsDetailsStore.commentsById.get(commentId);

    if (!comment) {
      return null;
    }

    const childIds = comment.kids ?? [];
    const hasChildren = childIds.length > 0;

    const loadedChildIds = childIds.filter((childId) =>
      newsDetailsStore.commentsById.has(childId),
    );

    const isExpanded =
      newsDetailsStore.expandedIds.has(comment.id);

    const areChildrenLoaded =
      newsDetailsStore.loadedParentIds.has(comment.id);

    const isChildrenLoading =
      newsDetailsStore.loadingChildrenIds.has(comment.id);

    const childrenError =
      newsDetailsStore.childrenErrors.get(comment.id);

    const isUnavailable =
      comment.deleted === true || comment.dead === true;

    const childrenContainerId =
      `comment-children-${comment.id}`;

    return (
      <Flex
        vertical
        gap="small"
        className="comment-item"
      >
        <Space size={[8, 4]} wrap>
          <Typography.Text strong>
            {comment.by ?? 'Неизвестный автор'}
          </Typography.Text>

          <Typography.Text type="secondary">
            {typeof comment.time === 'number'
              ? formatUnixTime(comment.time)
              : 'Дата недоступна'}
          </Typography.Text>
        </Space>

        {isUnavailable ? (
          <Typography.Text type="secondary">
            Комментарий удалён или недоступен.
          </Typography.Text>
        ) : (
          <Typography.Paragraph className="comment-text">
            {comment.text
              ? getCommentPlainText(comment.text)
              : 'Текст комментария недоступен.'}
          </Typography.Paragraph>
        )}

        {hasChildren && (
          <Button
            type="link"
            size="small"
            aria-expanded={isExpanded}
            aria-controls={childrenContainerId}
            style={{
              alignSelf: 'flex-start',
              paddingInline: 0,
            }}
            onClick={() => {
              newsDetailsStore.toggleComment(comment.id);
            }}
          >
            {isExpanded
              ? 'Скрыть ответы'
              : `Показать ответы (${childIds.length})`}
          </Button>
        )}

        {isExpanded && isChildrenLoading && (
          <Spin size="small" />
        )}

        {isExpanded && childrenError && (
          <Alert
            type="error"
            showIcon
            message="Не удалось загрузить ответы"
            description={childrenError}
            action={
              <Button
                size="small"
                onClick={() => {
                  void newsDetailsStore.loadChildren(
                    comment.id,
                  );
                }}
              >
                Повторить
              </Button>
            }
          />
        )}

        {isExpanded &&
          areChildrenLoaded &&
          loadedChildIds.length === 0 && (
            <Typography.Text
              id={childrenContainerId}
              type="secondary"
            >
              Ответы недоступны.
            </Typography.Text>
          )}

        {isExpanded &&
          areChildrenLoaded &&
          loadedChildIds.length > 0 && (
            <Flex
              id={childrenContainerId}
              vertical
              gap="large"
              className="comment-children"
            >
              {loadedChildIds.map((childId) => (
                <CommentItem
                  key={childId}
                  commentId={childId}
                />
              ))}
            </Flex>
          )}
      </Flex>
    );
  },
);