// src/utils/runMigration.js
import { runMigration } from './migrationScript';

// Function to execute migration from browser console
window.runMigration = async () => {
  try {
    console.log('🚀 Starting migration process...');
    const result = await runMigration();
    
    if (result.success) {
      console.log('✅ Migration completed successfully!');
      console.log('📊 You can now access the admin dashboard with Firebase data');
    } else {
      console.error('❌ Migration failed:', result.message);
    }
    
    return result;
  } catch (error) {
    console.error('❌ Migration error:', error);
    return { success: false, message: error.message };
  }
};

// Auto-run migration on import (optional)
console.log('🔧 Migration script loaded. Run window.runMigration() to start migration.');
