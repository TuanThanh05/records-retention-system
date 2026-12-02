import { useSearchParams } from 'react-router'

// Đồng bộ các bộ lọc được API hỗ trợ và trang đang xem với địa chỉ hiện tại.
export function useListParams(keys) {
  const [search, setSearch] = useSearchParams()
  const filters = Object.fromEntries([...search].filter(([key,value]) => keys.includes(key) && value))
  const number = Number(search.get('page'))
  const page = Number.isSafeInteger(number) && number > 0 ? number : 1
  // Đưa danh sách về trang đầu và xóa các điều kiện lọc trống.
  function filter(changes) {
    const next = Object.entries({ ...filters, ...changes }).filter(([,value]) => value)
    setSearch(Object.fromEntries(next))
  }
  // Tạo cấu hình phân trang từ số dòng và tổng kết quả máy chủ trả về.
  function pagination(data) {
    return { current: page, pageSize: data?.pageSize ?? 20, total: data?.total ?? 0, showSizeChanger: false,
      onChange: (number) => setSearch({ ...filters, page: String(number) }) }
  }
  return { params: { ...filters, page }, filter, pagination, filterKey: JSON.stringify(filters) }
}
