import { useState } from 'react'
import { Alert, App, Button, Card, Collapse, Modal, Space, Table, Upload } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { UploadOutlined } from '@ant-design/icons'
import { contentPath, uploadFile, removeFile } from '../../api/records'
import { client } from '../../api/client'
import { downloadFile } from '../../api/download'
import { MonoText } from '../../components/MonoText'
import { EmptyState } from '../../components/EmptyState'
import { StatusTag } from '../../components/StatusTag'
import { formatBytes, formatDateTime } from '../../utils/format'
import { colors } from '../../styles/theme'

// Chọn tệp và gửi tiến trình tải cho thành phần Upload.
function FileUpload({ code, fileId, onSaved, onFailure }) {
  const [fileList, setFileList] = useState([])
  const mutation = useMutation({
    mutationFn: ({ file, onProgress }) => uploadFile(code, fileId, file, ({ loaded, total }) => {
      if (total) onProgress({ percent: Math.round(100 * loaded / total) })
    }),
    onSuccess: onSaved, onError: onFailure,
  })
  // Báo kết quả của yêu cầu tải lên cho từng dòng tiến trình.
  function sendFile(request) {
    mutation.mutateAsync(request).then(request.onSuccess, request.onError)
  }
  return <Upload accept=".pdf,.docx,.xlsx,.jpg,.jpeg,.png" customRequest={sendFile}
    fileList={fileList} onChange={({ fileList: files }) => setFileList(files.filter((file) => file.status === 'uploading'))}
    maxCount={1} disabled={mutation.isPending} showUploadList={{ showRemoveIcon: false }}>
    <Button icon={<UploadOutlined />} loading={mutation.isPending}>{fileId ? 'Thay file' : 'Tải file lên'}</Button>
  </Upload>
}

// Chọn thông báo phù hợp cho lỗi đọc nội dung tệp.
function fileError(error) {
  if (error.code === 'FILE_INTEGRITY_FAILED') return 'File không khớp mã băm – đã cảnh báo Quản trị hệ thống và Giám đốc'
  if (error.code === 'CONTENT_DESTROYED') return 'Nội dung file đã bị hủy'
  return error.message
}

// Hiển thị trực tiếp phiên bản tệp và nhận diện lỗi do máy chủ trả về.
function FilePreview({ preview, close, onFailure }) {
  const { path, version, name, format } = preview
  const src = client.getUri({ url: path, params: { download: 0, version } })
  // Đọc lỗi qua client khi trình xem gốc không cung cấp trạng thái HTTP.
  async function diagnose() {
    try {
      await client.get(path, { params: { download: 0, version }, responseType: 'blob' })
      onFailure({ message: 'Không thể hiển thị nội dung file' })
    } catch (error) { onFailure(error) }
    close()
  }
  // Phân biệt lỗi JSON cùng nguồn với tài liệu PDF trong trình xem của trình duyệt.
  function inspectFrame(event) {
    let doc
    try { doc = event.currentTarget.contentDocument } catch { return }
    if (doc?.contentType === 'application/json') {
      try {
        const error = JSON.parse(doc.body.textContent).error
        onFailure(error)
        close()
      } catch { void diagnose() }
    }
  }
  return <Modal open width={960} title={name} onCancel={close} footer={null}>
    {format === 'PDF' ? <iframe title={name} src={src} onLoad={inspectFrame} onError={diagnose} style={{ width: '100%', height: '70vh', border: 0 }} />
      : <img alt={name} src={src} onError={diagnose} style={{ maxWidth: '100%', maxHeight: '70vh' }} />}
  </Modal>
}

// Quản lý tệp, phiên bản, quyền tải xuống và cảnh báo toàn vẹn.
export function RecordFiles({ record, canEditFiles, canDownload }) {
  const { message, modal } = App.useApp()
  const cache = useQueryClient()
  const [error, setError] = useState('')
  const [preview, setPreview] = useState(null)
  // Làm mới hồ sơ sau khi tải lên, thay phiên bản hoặc gỡ tệp.
  async function refreshFiles() {
    setError('')
    await cache.invalidateQueries({ queryKey: ['records', 'detail', record.code] })
  }
  // Hiện lỗi của thao tác tệp trong thẻ đang xem.
  function reportError(cause) {
    setError(fileError(cause))
  }
  const remove = useMutation({ mutationFn: (id) => removeFile(record.code, id), onSuccess: refreshFiles, onError: reportError })
  const download = useMutation({ mutationFn: ({ path, version }) => downloadFile(path, { version }), onError: reportError,
    onSuccess: () => setError('') })
  // Hiển thị thông tin và thao tác phù hợp với một phiên bản tệp.
  function versionRow(file, version, current) {
    const path = contentPath(record.code, file.id)
    const number = version.versionNo
    const viewable = ['PDF', 'JPG', 'JPEG', 'PNG'].includes(version.format)
    return <Space wrap key={number}>
      <strong>v{number}</strong><span>{version.format}</span><span>{formatBytes(version.sizeBytes)}</span>
      <MonoText>{version.sha256}</MonoText><span>{version.uploadedBy}</span><span>{formatDateTime(version.uploadedAt)}</span>
      {!version.contentAvailable ? <span>Nội dung đã hủy</span> : canDownload && <>
        {current && viewable && <Button onClick={() => { setError(''); setPreview({ path, version: number, format: version.format, name: file.originalName }) }}>Xem</Button>}
        <Button onClick={() => download.mutate({ path, version: number })}>Tải về</Button>
      </>}
    </Space>
  }
  // Trình bày phiên bản mới nhất trước, cho phép mở rộng các phiên bản cũ.
  function fileRow(file) {
    const [current, ...older] = [...file.versions].sort((a, b) => b.versionNo - a.versionNo)
    return <div style={{ color: file.isActive ? colors.text : colors.textMuted }}>
      <Space wrap><strong>{file.originalName}</strong>{!file.isActive && <StatusTag>Đã gỡ</StatusTag>}</Space>
      <div>{current && versionRow(file, current, true)}</div>
      {older.length > 0 && <Collapse ghost items={[{ key: 'versions', label: 'Các phiên bản',
        children: older.map((version) => <div key={version.versionNo}>{versionRow(file, version, false)}</div>) }]} />}
      {file.isActive && canEditFiles && <Space wrap>
        <FileUpload code={record.code} fileId={file.id} onSaved={refreshFiles} onFailure={reportError} />
        <Button danger onClick={() => modal.confirm({ title: 'Gỡ tệp ' + file.originalName + '?', okText: 'Gỡ', cancelText: 'Hủy',
          okButtonProps: { danger: true }, onOk: () => remove.mutateAsync(file.id).then(() => message.success('Đã gỡ tệp')) })}>Gỡ</Button>
      </Space>}
    </div>
  }
  return <Card title="Tệp" extra={canEditFiles && <FileUpload code={record.code} onSaved={refreshFiles} onFailure={reportError} />}>
    {error && <Alert type="error" title={error} />}
    <Table rowKey="id" size="middle" pagination={false} showHeader={false}
      dataSource={[...record.files].sort((a, b) => Number(b.isActive) - Number(a.isActive))}
      columns={[{ key: 'file', render: (_, file) => fileRow(file) }]} locale={{ emptyText: <EmptyState description="Chưa có tệp" /> }} />
    {preview && <FilePreview preview={preview} close={() => setPreview(null)} onFailure={reportError} />}
  </Card>
}
