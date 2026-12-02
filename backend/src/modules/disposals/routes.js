import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import * as s from './schema.js';
import * as ctrl from './controller.js';

// Nhóm API /api/disposals: Trưởng phòng lập đợt hủy cho phòng mình, Giám đốc phê duyệt / trả lại / thu hồi, tải biên bản – QT4.1, QT4.2
export const disposalRoutes = Router();
disposalRoutes.use(authenticate());

const manage = authorize('DISPOSAL.MANAGE');
const approve = authorize('DISPOSAL.APPROVE');
const p = { params: s.codeParam };

disposalRoutes.get('/', authorize('DISPOSAL.VIEW'), validate({ query: s.listBatchesQuery }), ctrl.listBatches);
disposalRoutes.post('/', manage, validate({ body: s.createBatchSchema }), ctrl.createBatch);
disposalRoutes.get('/:code', authorize('DISPOSAL.VIEW'), validate(p), ctrl.getBatch);
disposalRoutes.patch('/:code', manage, validate({ ...p, body: s.updateBatchSchema }), ctrl.updateBatch);
disposalRoutes.post('/:code/cancel', manage, validate({ ...p, body: s.reasonSchema }), ctrl.cancelBatch);
disposalRoutes.post('/:code/submit', manage, validate(p), ctrl.submitBatch);
disposalRoutes.post('/:code/approve', approve, validate({ ...p, body: s.approveSchema }), ctrl.approveBatch);
disposalRoutes.post('/:code/return', approve, validate({ ...p, body: s.reasonSchema }), ctrl.returnBatch);
disposalRoutes.post('/:code/revoke', authorize('DISPOSAL.REVOKE'), validate({ ...p, body: s.revokeSchema }), ctrl.revokeBatch);
disposalRoutes.get('/:code/certificate', authorize('CERTIFICATE.DOWNLOAD'), validate(p), ctrl.downloadCertificate);
disposalRoutes.get('/:code/export', authorize('DISPOSAL.EXPORT'), validate({ ...p, query: s.exportQuery }), ctrl.exportBatch);
