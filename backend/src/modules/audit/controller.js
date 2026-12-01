import * as service from './service.js';
import { actorFromReq } from '../../core/tx.js';

// GET /api/audit/logs
export async function listLogs(req, res) {
  res.json(await service.listLogs(actorFromReq(req), req.input.query));
}

// POST /api/audit/verify
export async function verifyChain(req, res) {
  res.json(await service.verifyChain(actorFromReq(req), req.user, req.input.body));
}

// GET /api/audit/checks
export async function listChecks(req, res) {
  res.json(await service.listChecks(req.input.query));
}

// GET /api/audit/anchors
export async function listAnchors(req, res) {
  res.json(await service.listAnchors());
}

// POST /api/audit/anchors/verify
export async function verifyAnchors(req, res) {
  res.json(await service.verifyAnchors(actorFromReq(req)));
}

// GET /api/audit/anchors/file
export async function downloadAnchors(req, res) {
  const file = await service.anchorFileForDownload(actorFromReq(req));
  res.download(file, 'audit-anchors.log');
}
