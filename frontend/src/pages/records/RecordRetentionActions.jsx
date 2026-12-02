import { useState } from 'react'
import { Button, Space } from 'antd'
import { useNavigate } from 'react-router'
import { useAuth } from '../../auth/AuthProvider'
import { MarkEndedModal } from '../retention/MarkEndedModal'
import { ExtensionRequestModal } from '../retention/ExtensionRequestModal'

// Hiển thị thao tác thời hạn và phong tỏa đúng quyền và trạng thái hồ sơ.
export function RecordRetentionActions({ record }) {
  const { can } = useAuth()
  const navigate = useNavigate()
  const [panel, setPanel] = useState(null)
  return <Space wrap>
    {can('RECORD.MARK_ENDED') && record.status === 'ARCHIVED' && record.validity === 'VALID' &&
      <Button onClick={() => setPanel('end')}>Đánh dấu hết hiệu lực</Button>}
    {can('EXTENSION.REQUEST') && record.status === 'EXPIRED' && !record.isOnHold &&
      <Button onClick={() => setPanel('extend')}>Đề xuất gia hạn</Button>}
    {can('HOLD.MANAGE') && ['ARCHIVED','EXPIRED','PENDING_DISPOSAL'].includes(record.status) && !record.isOnHold &&
      <Button onClick={() => navigate('/holds/new?records=' + encodeURIComponent(record.code))}>Phong tỏa</Button>}
    {panel === 'end' && <MarkEndedModal code={record.code} onClose={() => setPanel(null)} />}
    {panel === 'extend' && <ExtensionRequestModal recordCode={record.code} onClose={() => setPanel(null)} />}
  </Space>
}
