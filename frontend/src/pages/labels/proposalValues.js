export const FIELD_NAMES = {
  proposalType: 'Loại đề xuất', labelCode: 'Mã nhãn', groupCode: 'Nhóm hồ sơ', labelName: 'Tên nhãn',
  legalBasis: 'Căn cứ pháp lý', retentionType: 'Kiểu thời hạn', retentionYears: 'Thời hạn T (năm)',
  startTrigger: 'Mốc tính', eventName: 'Tên sự kiện', warningDays: 'Số ngày cảnh báo trước N',
  containsPersonalData: 'Có dữ liệu cá nhân', documentTypeCodes: 'Loại tài liệu áp dụng', proposalReason: 'Lý do đề xuất',
}

// Lấy dữ liệu nhập ban đầu từ một phiên bản, đổi danh sách loại sang tên trường ghi.
export function versionValues(version) {
  const values = {}
  for (const name of Object.keys(FIELD_NAMES)) values[name] = version[name]
  values.documentTypeCodes = version.documentTypes
  return values
}

// Chọn đúng các trường được gửi theo loại đề xuất, kiểu thời hạn và mốc tính.
export function proposalBody(values) {
  const { proposalType, labelCode, groupCode } = values
  const body = { proposalType, labelCode, proposalReason: values.proposalReason?.trim() }
  const legalBasis = values.legalBasis?.trim()
  if (proposalType === 'DEACTIVATE') {
    if (legalBasis) body.legalBasis = legalBasis
    return body
  }
  if (proposalType === 'CREATE') body.groupCode = groupCode
  const fixed = values.retentionType === 'FIXED'
  return { ...body, labelName: values.labelName?.trim(), legalBasis, retentionType: values.retentionType,
    retentionYears: fixed ? values.retentionYears : null, startTrigger: fixed ? values.startTrigger : null,
    eventName: fixed && values.startTrigger === 'EVENT_END' ? values.eventName?.trim() : null,
    warningDays: fixed ? values.warningDays : null, containsPersonalData: values.containsPersonalData,
    documentTypeCodes: values.documentTypeCodes }
}

// Chỉ giữ các trường thay đổi, so sánh danh sách loại tài liệu độc lập với thứ tự chọn.
export function proposalPatch(proposal, values) {
  const original = proposalBody(versionValues(proposal))
  const body = proposalBody({ ...versionValues(proposal), ...values })
  return Object.fromEntries(Object.entries(body).filter(([key, value]) => {
    if (key === 'documentTypeCodes') {
      return value.length !== original[key].length || value.some((code) => !original[key].includes(code))
    }
    return original[key] !== value
  }))
}
