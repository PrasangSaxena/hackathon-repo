import { supabase } from './supabase/client';

export interface HealthCheckResult {
  ordersTableExists: boolean;
  orderItemsTableExists: boolean;
  profilesTableExists: boolean;
  listingsTableExists: boolean;
  errors: string[];
}

/**
 * Check if all required database tables exist
 * This helps detect missing migrations early
 */
export async function checkDatabaseHealth(): Promise<HealthCheckResult> {
  const result: HealthCheckResult = {
    ordersTableExists: false,
    orderItemsTableExists: false,
    profilesTableExists: false,
    listingsTableExists: false,
    errors: []
  };

  try {
    // Check orders table
    const { error: ordersError } = await supabase
      .from('orders')
      .select('id')
      .limit(1);
    
    if (ordersError) {
      if (ordersError.code === 'PGRST205' || ordersError.message?.includes('orders')) {
        result.errors.push('Orders table not found');
      } else {
        result.errors.push(`Orders table error: ${ordersError.message}`);
      }
    } else {
      result.ordersTableExists = true;
    }

    // Check order_items table
    const { error: orderItemsError } = await supabase
      .from('order_items')
      .select('id')
      .limit(1);
    
    if (orderItemsError) {
      if (orderItemsError.code === 'PGRST205' || orderItemsError.message?.includes('order_items')) {
        result.errors.push('Order items table not found');
      } else {
        result.errors.push(`Order items table error: ${orderItemsError.message}`);
      }
    } else {
      result.orderItemsTableExists = true;
    }

    // Check profiles table
    const { error: profilesError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    if (profilesError) {
      if (profilesError.code === 'PGRST205' || profilesError.message?.includes('profiles')) {
        result.errors.push('Profiles table not found');
      } else {
        result.errors.push(`Profiles table error: ${profilesError.message}`);
      }
    } else {
      result.profilesTableExists = true;
    }

    // Check construction_material_listings table
    const { error: listingsError } = await supabase
      .from('construction_material_listings')
      .select('id')
      .limit(1);
    
    if (listingsError) {
      if (listingsError.code === 'PGRST205' || listingsError.message?.includes('construction_material_listings')) {
        result.errors.push('Construction material listings table not found');
      } else {
        result.errors.push(`Construction material listings table error: ${listingsError.message}`);
      }
    } else {
      result.listingsTableExists = true;
    }

  } catch (error: any) {
    result.errors.push(`Health check failed: ${error.message}`);
  }

  return result;
}

/**
 * Log database health status to console
 */
export function logDatabaseHealth(health: HealthCheckResult) {
  console.log('🏥 Database Health Check:');
  console.log('  ✓ Orders table:', health.ordersTableExists ? '✅' : '❌');
  console.log('  ✓ Order items table:', health.orderItemsTableExists ? '✅' : '❌');
  console.log('  ✓ Profiles table:', health.profilesTableExists ? '✅' : '❌');
  console.log('  ✓ Listings table:', health.listingsTableExists ? '✅' : '❌');
  
  if (health.errors.length > 0) {
    console.error('⚠️ Database Issues Found:');
    health.errors.forEach(error => console.error(`  - ${error}`));
    console.error('📋 ACTION: Run migrations in /supabase/migrations/ folder');
    console.error('📖 See URGENT_DATABASE_SETUP.md for instructions');
  } else {
    console.log('✅ All database tables are healthy!');
  }
}
