import { useNavigate } from 'react-router'
import { PageHeader } from '../../components/PageHeader'
import { RecordForm } from './RecordForm'

// Tạo hồ sơ rồi mở trang chi tiết để tiếp tục tải tệp.
export function RecordCreate() {
  const navigate = useNavigate()
  return <><PageHeader title="Tạo hồ sơ" /><RecordForm onDone={(saved) => navigate('/records/' + saved.code)}
    onCancel={() => navigate('/records')} /></>
}
