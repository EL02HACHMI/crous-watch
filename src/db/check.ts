import { checkDatabaseConnection } from './index.ts';

async function main() {
    try {
        await checkDatabaseConnection();
        console.log('PostgreSQL connection: OK');
        console.log('Database: connected');
    } catch (error: any) {
        console.error('PostgreSQL connection: FAILED');
        console.error(`Reason: ${error?.message || 'unknown database error'}`);
        process.exitCode = 1;
    }
}

main();