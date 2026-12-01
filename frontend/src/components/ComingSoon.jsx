import { PageHeader } from './PageHeader'

// Hiển thị tên chức năng và phần việc phụ trách màn hình.
export function ComingSoon({ title, task }) {
  return <PageHeader title={title} description={'Chức năng thuộc phần việc ' + task} />
}
