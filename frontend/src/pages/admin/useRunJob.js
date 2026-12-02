import { App } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { runBackup, runJob } from '../../api/admin'
import { JOB_VN } from '../../utils/labels'

const affected = { EXPIRY_SCAN: [['retention'], ['records'], ['notifications']], DISPOSAL_EXECUTION: [['disposals'], ['records'], ['retention']],
  AUDIT_ANCHOR: [['audit', 'anchors']], BACKUP: [['admin', 'backups']] }

// Chạy tác vụ hoặc sao lưu, báo kết quả và làm mới dữ liệu liên quan.
export function useRunJob() {
  const cache = useQueryClient()
  const { message } = App.useApp()
  return useMutation({ mutationFn: (job) => job === 'BACKUP' ? runBackup() : runJob(job.toLowerCase().replaceAll('_', '-')),
    onSuccess: ({ result, note }, job) => {
      const type = result === 'SUCCESS' ? 'success' : result === 'FAILED' ? 'error' : 'warning'
      message[type](JOB_VN[job] + ': ' + JOB_VN[result] + ' – ' + note)
      return Promise.all([['admin', 'jobs'], ...affected[job]].map((queryKey) => cache.invalidateQueries({ queryKey })))
    }, onError: (e) => { message.error(e.message) } })
}
