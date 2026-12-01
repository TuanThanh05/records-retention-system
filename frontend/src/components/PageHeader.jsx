// Hiển thị tiêu đề trang, mô tả và nhóm nút thao tác.
export function PageHeader({ title, description, actions }) {
  return <header className="page-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions}</header>
}
