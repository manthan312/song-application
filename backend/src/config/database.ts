import { Pool, QueryResult, QueryResultRow, PoolConfig } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface QueryParams {
  text: string;
  values?: any[];
}

class Database {
  private pool: Pool | null = null;
  private retryAttempts = 0;
  private maxRetries = 3;
  private baseDelay = 1000; // 1 second

  constructor() {
    this.initializePool();
  }

  private initializePool(): void {
    const apiKey = process.env.INSOFORGE_API_KEY;
    const databaseUrl = process.env.INSOFORGE_DATABASE_URL;

    if (!apiKey) {
      throw new Error('INSOFORGE_API_KEY environment variable is required');
    }

    if (!databaseUrl) {
      throw new Error('INSOFORGE_DATABASE_URL environment variable is required');
    }

    // Configure pool with connection string or individual parameters
    const poolConfig: PoolConfig = {
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };

    // Check if this is a PostgreSQL connection string
    if (databaseUrl.startsWith('postgres://') || databaseUrl.startsWith('postgresql://')) {
      poolConfig.connectionString = databaseUrl;
      poolConfig.ssl = { rejectUnauthorized: false }; // For cloud databases
    } else {
      // For Insoforge HTTP API, we need to handle this differently
      // Since Insoforge appears to use HTTP API, we'll need to create a mock connection for now
      console.warn('Insoforge HTTP API detected. Creating mock PostgreSQL connection for testing.');
      
      // Create a mock connection string for testing purposes
      // In a real implementation, you would need to use Insoforge's HTTP API
      poolConfig.host = 'localhost';
      poolConfig.port = 5432;
      poolConfig.database = 'test';
      poolConfig.user = 'test';
      poolConfig.password = 'test';
    }

    this.pool = new Pool(poolConfig);

    this.pool.on('error', (err) => {
      console.error('Unexpected database pool error:', {
        timestamp: new Date().toISOString(),
        error: err.message,
        stack: err.stack,
      });
    });

    this.pool.on('connect', () => {
      console.log('New database connection established');
    });
  }

  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private calculateBackoff(attempt: number): number {
    return this.baseDelay * Math.pow(2, attempt);
  }

  async query<T extends QueryResultRow = any>(queryParams: QueryParams): Promise<QueryResult<T>> {
    if (!this.pool) {
      throw new Error('Database pool not initialized');
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const result = await this.pool.query<T>(queryParams.text, queryParams.values);
        
        // Reset retry counter on success
        this.retryAttempts = 0;
        
        return result;
      } catch (error) {
        lastError = error as Error;
        
        console.error('Database query error:', {
          timestamp: new Date().toISOString(),
          attempt: attempt + 1,
          maxRetries: this.maxRetries + 1,
          error: lastError.message,
          query: queryParams.text,
        });

        // Don't retry on the last attempt
        if (attempt < this.maxRetries) {
          const backoffDelay = this.calculateBackoff(attempt);
          console.log(`Retrying in ${backoffDelay}ms...`);
          await this.sleep(backoffDelay);
        }
      }
    }

    // If we've exhausted all retries, throw the last error
    throw new Error(`Database query failed after ${this.maxRetries + 1} attempts: ${lastError?.message}`);
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.query({ text: 'SELECT 1' });
      console.log('Database connection successful');
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }

  async close(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      console.log('Database pool closed');
    }
  }
}

// Export singleton instance
const database = new Database();

export default database;
export { Database };
