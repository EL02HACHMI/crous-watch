import dotenv from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { getTableName } from 'drizzle-orm';
import { Pool } from 'pg';
import * as schema from './schema.ts';
import { MockCrousProvider } from '../services/crous/MockCrousProvider.ts';

dotenv.config();

// Global connection pool caching across hot-reloads
declare global {
  var _postgresPool: Pool | undefined;
  var _mockDbStore: Map<string, any[]> | undefined;
  var _isDbConnected: boolean | undefined;
}

export const createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env.SQL_HOST,
      port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : 5432,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      ssl: process.env.SQL_SSL === 'true' ? { rejectUnauthorized: false } : false,
      max: 10,
      connectionTimeoutMillis: 2000,
    });

    global._postgresPool.on('error', (err) => {
      console.warn('PostgreSQL idle client notice (falling back to mock if needed):', err.message);
    });
  }
  return global._postgresPool;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env.SQL_HOST &&
    process.env.SQL_USER &&
    process.env.SQL_PASSWORD &&
    process.env.SQL_DB_NAME
  );
}

// In-Memory store for offline / mock mode
function getStore(): Map<string, any[]> {
  if (!global._mockDbStore) {
    const store = new Map<string, any[]>();
    store.set('users', [
      {
        id: 1,
        uid: 'admin-preview-user',
        email: 'admin@crouswatch.admin',
        displayName: 'Administrateur Veilleo',
        role: 'admin',
        createdAt: new Date(),
      },
    ]);

    // Prepopulate with sample CROUS housing offers
    const mockProvider = new MockCrousProvider();
    const offers = (mockProvider as any).mockDatabase || [];
    const seededOffers = offers.map((o: any, index: number) => ({
      ...o,
      id: index + 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    store.set('housing_offers', seededOffers);

    store.set('offer_history', seededOffers.slice(0, 5).map((o: any) => ({
      id: o.id,
      offerId: o.id,
      price: o.price,
      surface: o.surface,
      available: o.available,
      observedAt: new Date(Date.now() - 3600000),
    })));

    store.set('offer_events', seededOffers.slice(0, 3).map((o: any, idx: number) => ({
      id: idx + 1,
      offerId: o.id,
      eventType: 'NEW_OFFER',
      eventKey: `seed-${o.id}`,
      details: `Nouveau logement CROUS détecté à ${o.city}`,
      createdAt: new Date(Date.now() - 7200000),
    })));

    store.set('alerts', []);
    store.set('alert_matches', []);
    store.set('favorites', []);
    store.set('notifications', []);
    store.set('notification_events', []);
    store.set('monitoring_logs', [
      {
        id: 1,
        city: 'Amiens',
        status: 'SUCCESS',
        offersFound: seededOffers.filter((o: any) => o.city === 'Amiens').length,
        newOffers: 2,
        matchesFound: 1,
        notificationsSent: 1,
        durationMs: 420,
        createdAt: new Date(Date.now() - 15 * 60 * 1000),
      },
    ]);

    global._mockDbStore = store;
  }
  return global._mockDbStore;
}

function evalCondition(cond: any, row: any): boolean {
  if (!cond) return true;
  if (cond.queryChunks) {
    const nested = cond.queryChunks.filter((c: any) => c && c.constructor?.name === 'SQL');
    if (nested.length > 0) {
      const hasOr = cond.queryChunks.some(
        (c: any) => Array.isArray(c.value) && c.value.join('').toLowerCase().includes('or')
      );
      if (hasOr) {
        return nested.some((sub: any) => evalCondition(sub, row));
      }
      return nested.every((sub: any) => evalCondition(sub, row));
    }

    let col: string | null = null;
    let val: any = undefined;
    let isLte = false;
    let isGte = false;
    let isIn = false;
    let isNot = false;

    for (const chunk of cond.queryChunks) {
      if (chunk && chunk.name) col = chunk.name;
      if (chunk && chunk.value !== undefined && chunk.constructor?.name === 'Param') val = chunk.value;
      if (chunk && chunk.value && Array.isArray(chunk.value)) {
        const str = chunk.value.join('');
        if (str.includes('<=')) isLte = true;
        else if (str.includes('>=')) isGte = true;
        else if (str.includes('in') || str.includes('IN')) isIn = true;
        else if (str.includes('!=') || str.includes('<>')) isNot = true;
      }
    }

    if (col) {
      const camel = col.replace(/_([a-z])/g, (_, g) => g.toUpperCase());
      const rowVal = row[camel] !== undefined ? row[camel] : row[col];

      if (isLte) return Number(rowVal) <= Number(val);
      if (isGte) return Number(rowVal) >= Number(val);
      if (isIn && Array.isArray(val)) return val.includes(rowVal);
      if (isNot) return rowVal !== val;
      return rowVal === val;
    }
  }
  return true;
}

function resolveTableName(table: any): string {
  try {
    return getTableName(table);
  } catch {
    return table?._?.name || 'unknown';
  }
}

let nextId = 1000;

function createMockDrizzle(): any {
  return {
    select: (projection?: any) => {
      let targetTable: any = null;
      let condition: any = null;
      let limitCount: number | null = null;
      let isDescending = false;
      let joinTable: any = null;
      let joinCondition: any = null;

      const builder: any = {
        from: (tbl: any) => {
          targetTable = tbl;
          return builder;
        },
        where: (cond: any) => {
          condition = cond;
          return builder;
        },
        orderBy: (...args: any[]) => {
          const str = JSON.stringify(args);
          if (str.includes('desc')) isDescending = true;
          return builder;
        },
        limit: (n: number) => {
          limitCount = n;
          return builder;
        },
        innerJoin: (joinTbl: any, joinCond: any) => {
          joinTable = joinTbl;
          joinCondition = joinCond;
          return builder;
        },
        then: (onfulfilled?: (val: any) => any, onrejected?: (reason: any) => any) => {
          try {
            const store = getStore();
            const tableName = resolveTableName(targetTable);
            let rows = [...(store.get(tableName) || [])];

            if (joinTable) {
              const joinName = resolveTableName(joinTable);
              const joinRows = store.get(joinName) || [];
              const joined: any[] = [];
              for (const r of rows) {
                for (const jr of joinRows) {
                  joined.push({
                    favoriteId: r.id,
                    savedAt: r.createdAt,
                    offer: jr,
                    ...r,
                    [joinName]: jr,
                  });
                }
              }
              rows = joined;
            }

            if (condition) {
              rows = rows.filter((r) => evalCondition(condition, r));
            }

            if (isDescending) {
              rows.reverse();
            }

            if (limitCount !== null) {
              rows = rows.slice(0, limitCount);
            }

            if (projection && typeof projection === 'object' && projection.count) {
              rows = [{ count: rows.length }];
            }

            return Promise.resolve(onfulfilled ? onfulfilled(rows) : rows);
          } catch (err) {
            return onrejected ? Promise.resolve(onrejected(err)) : Promise.reject(err);
          }
        },
      };
      return builder;
    },

    insert: (table: any) => {
      const tableName = resolveTableName(table);
      let insertedRows: any[] = [];

      const builder: any = {
        values: (val: any) => {
          const store = getStore();
          const list = store.get(tableName) || [];
          const items = Array.isArray(val) ? val : [val];
          insertedRows = items.map((item) => ({
            ...item,
            id: item.id || ++nextId,
            createdAt: item.createdAt || new Date(),
            updatedAt: item.updatedAt || new Date(),
          }));
          list.push(...insertedRows);
          store.set(tableName, list);
          return builder;
        },
        returning: () => builder,
        then: (onfulfilled?: (val: any) => any, onrejected?: (reason: any) => any) => {
          return Promise.resolve(onfulfilled ? onfulfilled(insertedRows) : insertedRows);
        },
      };
      return builder;
    },

    update: (table: any) => {
      const tableName = resolveTableName(table);
      let updates: any = {};
      let condition: any = null;

      const builder: any = {
        set: (vals: any) => {
          updates = vals;
          return builder;
        },
        where: (cond: any) => {
          condition = cond;
          return builder;
        },
        returning: () => builder,
        then: (onfulfilled?: (val: any) => any, onrejected?: (reason: any) => any) => {
          try {
            const store = getStore();
            const list = store.get(tableName) || [];
            const updatedRows: any[] = [];

            for (let i = 0; i < list.length; i++) {
              if (evalCondition(condition, list[i])) {
                list[i] = { ...list[i], ...updates, updatedAt: new Date() };
                updatedRows.push(list[i]);
              }
            }

            return Promise.resolve(onfulfilled ? onfulfilled(updatedRows) : updatedRows);
          } catch (err) {
            return onrejected ? Promise.resolve(onrejected(err)) : Promise.reject(err);
          }
        },
      };
      return builder;
    },

    delete: (table: any) => {
      const tableName = resolveTableName(table);
      let condition: any = null;

      const builder: any = {
        where: (cond: any) => {
          condition = cond;
          return builder;
        },
        returning: () => builder,
        then: (onfulfilled?: (val: any) => any, onrejected?: (reason: any) => any) => {
          try {
            const store = getStore();
            const list = store.get(tableName) || [];
            const remaining = list.filter((r) => !evalCondition(condition, r));
            store.set(tableName, remaining);
            return Promise.resolve(onfulfilled ? onfulfilled([]) : []);
          } catch (err) {
            return onrejected ? Promise.resolve(onrejected(err)) : Promise.reject(err);
          }
        },
      };
      return builder;
    },

    query: new Proxy(
      {},
      {
        get: () => ({
          findMany: async () => [],
          findFirst: async () => null,
          findUnique: async () => null,
        }),
      }
    ),
  };
}

let realDrizzleInstance: any = null;
const mockDrizzleInstance = createMockDrizzle();

export async function checkDatabaseConnection(): Promise<void> {
  if (!isDatabaseConfigured()) {
    console.warn('[AI Studio] PostgreSQL not configured — in-memory mock active');
    global._isDbConnected = false;
    return;
  }

  try {
    const pool = createPool();
    const client = await pool.connect();
    try {
      await client.query('SELECT 1');
      global._isDbConnected = true;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.warn('[AI Studio] PostgreSQL connection failed, falling back to mock:', error.message);
    global._isDbConnected = false;
  }
}

// Proxied Drizzle export: uses PostgreSQL if connected, or transparent in-memory mock
export const db = new Proxy(mockDrizzleInstance, {
  get: (target, prop) => {
    if (global._isDbConnected) {
      if (!realDrizzleInstance) {
        realDrizzleInstance = drizzle(createPool(), { schema });
      }
      return (realDrizzleInstance as any)[prop];
    }
    return (mockDrizzleInstance as any)[prop];
  },
}) as unknown as ReturnType<typeof drizzle<typeof schema>>;
