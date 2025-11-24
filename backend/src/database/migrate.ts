import db from './db';

export function runMigrations() {
  console.log('Initializing in-memory database...');
  // In-memory database doesn't need migrations
  // All maps are already initialized
  console.log('Database initialization completed!');
}

// Run migrations if this file is executed directly
if (require.main === module) {
  try {
    runMigrations();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}
