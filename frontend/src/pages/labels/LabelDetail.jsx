import { useState } from 'react'
import { Alert, Button, Card, Form, Result, Select, Space, Spin } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import { compareVersions, getLabel } from '../../api/labels'
import { useAuth } from '../../auth/AuthProvider'
import { PageHeader } from '../../components/PageHeader'
import { MonoText } from '../../components/MonoText'
import { QueryTable } from '../../components/QueryTable'
import { formatDateTime, retentionText } from '../../utils/format'
import { PROPOSAL_VN } from '../../utils/labels'
import { proposalStatus, typeCount } from './LabelList'
import { ChangeTable } from './ChangeTable'

// Chọn và so sánh hai phiên bản từ lịch sử nhãn.
function VersionComparison({ code, versions }) {
  const [pair, setPair] = useState(null)
  const query = useQuery({ queryKey: ['labels', 'compare', code, pair], queryFn: ({ signal }) => compareVersions(code, pair, signal), enabled: !!pair })
  const options = versions.map(({ versionNo }) => ({ value: versionNo, label: 'v' + versionNo }))
  return <Card title="So sánh phiên bản">
    <Form layout="inline" initialValues={{ from: versions[1].versionNo, to: versions[0].versionNo }} onFinish={setPair}>
      <Form.Item label="Từ phiên bản" name="from"><Select options={options} /></Form.Item>
      <Form.Item label="Đến phiên bản" name="to"><Select options={options} /></Form.Item>
      <Button htmlType="submit" loading={query.isFetching}>So sánh</Button>
    </Form>
    {query.error && <Alert type="error" title={query.error.message} />}
    {query.data && <ChangeTable changes={query.data.changes} />}
  </Card>
}

// Hiển thị lịch sử nhãn và các thao tác đề xuất được phép.
export function LabelDetail() {
  const { code } = useParams()
  const { can } = useAuth()
  const navigate = useNavigate()
  const query = useQuery({ queryKey: ['labels', 'detail', code], queryFn: ({ signal }) => getLabel(code, signal) })
  if (query.isPending) return <Spin />
  if (query.error?.status === 404) return <Result status="404" title="Không tìm thấy nhãn" extra={<Button onClick={() => navigate('/labels')}>Về danh sách</Button>} />
  if (query.error) return <Alert type="error" title={query.error.message} />
  const versions = [...query.data.versions].sort((a, b) => b.versionNo - a.versionNo)
  const canPropose = can('LABEL.PROPOSE') && versions.some((v) => v.status === 'ACTIVE') && !versions.some((v) => ['DRAFT','PENDING','REJECTED'].includes(v.status))
  const columns = [
    { title: 'Phiên bản', dataIndex: 'versionNo', render: (v, row) => <MonoText to={'/labels/proposals/' + row.id}>{'v' + v}</MonoText> },
    { title: 'Loại đề xuất', dataIndex: 'proposalType', render: (v) => PROPOSAL_VN[v] },
    { title: 'Trạng thái', dataIndex: 'status', render: proposalStatus },
    { title: 'Thời hạn', key: 'retention', render: (_, row) => retentionText(row) },
    { title: 'Loại tài liệu', dataIndex: 'documentTypes', render: typeCount },
    { title: 'Hiệu lực từ', dataIndex: 'effectiveAt', render: formatDateTime }, { title: 'Hết hiệu lực', dataIndex: 'retiredAt', render: formatDateTime },
    { title: 'Số hồ sơ đang gắn', dataIndex: 'recordCount' }, { title: 'Người lập', dataIndex: 'createdBy' },
    { title: 'Người duyệt', dataIndex: 'reviewedBy', render: (v) => v ?? '—' },
  ]
  return <><PageHeader title={query.data.name} description={<MonoText>{code}</MonoText>} actions={canPropose && <Space wrap>
    <Button onClick={() => navigate('/labels/proposals/new?type=UPDATE&label=' + code)}>Đề xuất sửa</Button>
    <Button onClick={() => navigate('/labels/proposals/new?type=DEACTIVATE&label=' + code)}>Đề xuất ngừng áp dụng</Button>
  </Space>} />
    <Card title="Lịch sử phiên bản" style={{ marginBottom: 24 }}><QueryTable rowKey="id" query={query} rows={versions} columns={columns} /></Card>
    {versions.length >= 2 && <VersionComparison key={code} code={code} versions={versions} />}
  </>
}
