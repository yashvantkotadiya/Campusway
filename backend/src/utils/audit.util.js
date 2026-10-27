import { AuditLog } from '../models/AuditLog.js';

export const recordAuditLog = async ({
  req,
  user,
  action,
  entityType,
  entityId,
  details = {}
}) => {
  try {
    const ipAddress = req?.ip || req?.headers['x-forwarded-for'] || req?.socket?.remoteAddress;
    const userAgent = req?.headers['user-agent'] || 'unknown';

    await AuditLog.create({
      user: user?._id || user?.id,
      userEmail: user?.email,
      userRole: user?.role,
      action,
      entityType,
      entityId,
      details,
      ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
      userAgent
    });
  } catch (err) {
    console.error(`[Audit Log Error] Failed to write audit record: ${err.message}`);
  }
};
