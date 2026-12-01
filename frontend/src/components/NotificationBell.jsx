import { useState } from 'react'
import { Alert, App, Badge, Button, Drawer, Spin } from 'antd'
import { BellOutlined } from '@ant-design/icons'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { listNotifications, getUnreadCount, markRead, markAllRead } from '../api/notifications'
import { NOTIFICATION_VN, toneOf } from '../utils/labels'
import { fromNow } from '../utils/format'
import { StatusTag } from './StatusTag'
import { EmptyState } from './EmptyState'

const DETAIL_PATHS = { RECORD: '/records', DISPOSAL_BATCH: '/disposals', EXTENSION: '/extensions', LEGAL_HOLD: '/holds', LABEL: '/labels' }
const LIST_PATHS = { DOCUMENT_TYPE: '/catalog', AUDIT_LOG: '/audit', USER: '/admin', DEPARTMENT: '/admin', SETTING: '/admin' }

// Hiển thị chuông, phân trang thông báo và mở đối tượng sau khi đánh dấu đã đọc.
export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const cache = useQueryClient()
  const { message } = App.useApp()
  const count = useQuery({ queryKey: ['notifications', 'count'], queryFn: getUnreadCount, refetchInterval: 60000 })
  const list = useInfiniteQuery({
    queryKey: ['notifications', 'list'], enabled: open, initialPageParam: 1,
    queryFn: ({ pageParam }) => listNotifications({ page: pageParam }),
    getNextPageParam: ({ page, pageSize, total }) => page * pageSize < total ? page + 1 : undefined,
  })
  const read = useMutation({
    mutationFn: (item) => item ? markRead(item.id) : markAllRead(),
    // Cập nhật số chưa đọc và mở trang liên quan tới thông báo.
    onSuccess(result, item) {
      cache.setQueryData(['notifications', 'count'], { unreadCount: result.unreadCount })
      cache.invalidateQueries({ queryKey: ['notifications'] })
      if (!item) return
      setOpen(false)
      const base = DETAIL_PATHS[item.objectType]
      const path = base && item.objectCode ? base + '/' + encodeURIComponent(item.objectCode) : LIST_PATHS[item.objectType]
      if (path) navigate(path)
    },
    onError: (error) => message.error(error.message),
  })
  const items = list.data?.pages.flatMap((page) => page.items) ?? []
  return <>
    <Button type="text" aria-label="Thông báo" onClick={() => setOpen(true)}
      icon={<Badge count={count.data?.unreadCount}><BellOutlined /></Badge>} />
    <Drawer title="Thông báo" placement="right" size={420} open={open} onClose={() => setOpen(false)}>
      <Button disabled={!count.data?.unreadCount || read.isPending} onClick={() => read.mutate()}>Đánh dấu tất cả đã đọc</Button>
      {(list.error || count.error) && <Alert type="error" title={(list.error || count.error).message} />}
      {list.isPending && <Spin />}
      {list.isSuccess && !items.length && <EmptyState description="Chưa có thông báo" />}
      {items.map((item) => <button type="button" key={item.id} disabled={read.isPending}
        className={'notice' + (item.isRead ? '' : ' unread')} onClick={() => read.mutate(item)}>
        <StatusTag tone={toneOf(item.type)}>{NOTIFICATION_VN[item.type] ?? item.type}</StatusTag>
        <span>{item.message}</span><small>{fromNow(item.createdAt)}</small>
      </button>)}
      {list.hasNextPage && <Button loading={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>Xem thêm</Button>}
    </Drawer>
  </>
}
