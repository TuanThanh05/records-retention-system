import { Button, Select, Tabs, Tooltip } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { listLabels, listProposals } from '../../api/labels'
import { useAuth } from '../../auth/AuthProvider'
import { departmentColumn } from '../../components/recordColumns'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { StatusTag } from '../../components/StatusTag'
import { QueryTable } from '../../components/QueryTable'
import { formatDateTime, retentionText } from '../../utils/format'
import { PROPOSAL_VN, toneOf } from '../../utils/labels'
import { displayValue } from './ChangeTable'

// Hiển thị số loại tài liệu và các mã đi kèm.
export function typeCount(codes) {
  return <Tooltip title={codes.join(', ')}><span>{codes.length}</span></Tooltip>
}

// Hiển thị trạng thái đề xuất bằng nhãn tiếng Việt.
export function proposalStatus(status) {
  return <StatusTag tone={toneOf(status)}>{PROPOSAL_VN[status]}</StatusTag>
}

// Dựng các cột nhãn theo phạm vi xem của người dùng.
function labelColumns(all) {
  return [
    { title: 'Mã nhãn', dataIndex: 'code', render: (v) => <MonoText to={'/labels/' + v}>{v}</MonoText> },
    { title: 'Tên', dataIndex: 'name' }, { title: 'Nhóm', dataIndex: ['group', 'name'] },
    ...(all ? [departmentColumn] : []),
    { title: 'Phiên bản hiệu lực', dataIndex: 'active', render: (v) => v ? 'v' + v.versionNo : <StatusTag>Đã ngừng áp dụng</StatusTag> },
    { title: 'Thời hạn', key: 'retention', render: (_, row) => retentionText(row.active) },
    { title: 'Cảnh báo trước', dataIndex: ['active', 'warningDays'], render: (v) => v == null ? '—' : v + ' ngày' },
    { title: 'Dữ liệu cá nhân', dataIndex: ['active', 'containsPersonalData'], render: displayValue },
    { title: 'Loại tài liệu', dataIndex: 'documentTypes', render: typeCount },
    { title: 'Hiệu lực từ', dataIndex: ['active', 'effectiveAt'], render: formatDateTime },
    { title: 'Đề xuất đang mở', dataIndex: 'openProposal', render: (v) => v ? <Link to={'/labels/proposals/' + v.id}>
      v{v.versionNo} – {PROPOSAL_VN[v.proposalType]} – {PROPOSAL_VN[v.status]}</Link> : '—' },
  ]
}

// Dựng các cột đề xuất và mã phòng khi xem toàn doanh nghiệp.
function proposalColumns(all) {
  return [
    { title: 'Đề xuất', dataIndex: 'id', render: (id, row) => <MonoText to={'/labels/proposals/' + id}>{row.labelCode + ' v' + row.versionNo}</MonoText> },
    { title: 'Loại', dataIndex: 'proposalType', render: (v) => PROPOSAL_VN[v] },
    { title: 'Tên nhãn', dataIndex: 'labelName' },
    ...(all ? [{ title: 'Phòng ban', dataIndex: 'department', render: (code) => <MonoText>{code}</MonoText> }] : []),
    { title: 'Trạng thái', dataIndex: 'status', render: proposalStatus },
    { title: 'Người lập', dataIndex: 'createdBy' }, { title: 'Ngày gửi', dataIndex: 'submittedAt', render: formatDateTime },
    { title: 'Người duyệt', dataIndex: 'reviewedBy', render: (v) => v ?? '—' },
  ]
}

// Liệt kê các nhãn và đề xuất với tab và trạng thái lọc trên URL.
export function LabelList() {
  const { can, scopeOf } = useAuth()
  const all = scopeOf('LABEL.VIEW') === 'ALL'
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const proposals = search.get('tab') === 'proposals'
  const params = { status: search.get('status') || undefined }
  const labels = useQuery({ queryKey: ['labels', 'list'], queryFn: listLabels, enabled: !proposals })
  const requests = useQuery({ queryKey: ['labels', 'proposals', params], queryFn: ({ signal }) => listProposals(params, signal), enabled: proposals })
  return <><PageHeader title="Nhãn lưu trữ" actions={can('LABEL.PROPOSE') &&
    <Button type="primary" onClick={() => navigate('/labels/proposals/new')}>Lập đề xuất</Button>} />
    <Tabs activeKey={proposals ? 'proposals' : 'labels'} onChange={(tab) => setSearch({ tab })}
      items={[{ key: 'labels', label: 'Nhãn' }, { key: 'proposals', label: 'Đề xuất' }]} />
    {proposals && <Select allowClear aria-label="Trạng thái" placeholder="Trạng thái" style={{ minWidth: 160, marginBottom: 16 }}
      options={['DRAFT','PENDING','ACTIVE','RETIRED','REJECTED'].map((value) => ({ value, label: PROPOSAL_VN[value] }))}
      value={params.status} onChange={(status) => setSearch(status ? { tab: 'proposals', status } : { tab: 'proposals' })} />}
    <QueryTable query={proposals ? requests : labels} columns={proposals ? proposalColumns(all) : labelColumns(all)} rowKey={proposals ? 'id' : 'code'} />
  </>
}
