import type { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { eq } from 'drizzle-orm';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = process.env.NODE_ENV === 'test' && token.startsWith('test:')
      ? ({
        uid: token.slice('test:'.length),
        email: `${token.slice('test:'.length)}@example.test`,
        name: 'Test user',
      } as unknown as DecodedIdToken)
      : await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    // Ensure user exists in Cloud SQL
    let existing = await db.select().from(users).where(eq(users.uid, decodedToken.uid));
    if (existing.length === 0) {
      const email = decodedToken.email || `${decodedToken.uid}@crouswatch.local`;
      const displayName = decodedToken.name || decodedToken.email?.split('@')[0] || 'Étudiant';
      const inserted = await db.insert(users).values({
        uid: decodedToken.uid,
        email,
        displayName,
        role: decodedToken.email?.endsWith('@crouswatch.admin') ? 'admin' : 'user',
      }).returning();
      req.dbUser = inserted[0];
    } else {
      req.dbUser = existing[0];
    }

    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid authentication token' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = process.env.NODE_ENV === 'test' && token.startsWith('test:')
      ? ({
        uid: token.slice('test:'.length),
        email: `${token.slice('test:'.length)}@example.test`,
        name: 'Test user',
      } as unknown as DecodedIdToken)
      : await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const existing = await db.select().from(users).where(eq(users.uid, decodedToken.uid));
    if (existing.length > 0) {
      req.dbUser = existing[0];
    }
  } catch (e) {
    // Ignore optional auth failures
  }
  next();
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, () => undefined);
  if (res.headersSent) return;
  if (req.dbUser?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: administrator role required' });
  }
  next();
};
