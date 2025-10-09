-- Fix Orders Table and RLS Policies
-- This migration ensures proper access control for the orders and order_items tables

-- ============================================================================
-- 1. CREATE ORDERS TABLE (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  buyer_email TEXT,
  seller_email TEXT,
  total_amount DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(10, 2) NOT NULL,
  commission_fee DECIMAL(10, 2) NOT NULL DEFAULT 0,
  carbon_saved DECIMAL(10, 2) DEFAULT 0,
  buyer_city TEXT,
  buyer_state TEXT,
  seller_city TEXT,
  seller_state TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. CREATE ORDER_ITEMS TABLE (if not exists)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.construction_material_listings(id) ON DELETE SET NULL,
  listing_type TEXT NOT NULL,
  waste_type TEXT,
  surplus_item TEXT,
  component_materials TEXT[],
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. CREATE INDEXES FOR BETTER PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON public.orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- ============================================================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. DROP EXISTING POLICIES (to avoid conflicts)
-- ============================================================================

DROP POLICY IF EXISTS "Users can view their own purchases" ON public.orders;
DROP POLICY IF EXISTS "Users can view their own sales" ON public.orders;
DROP POLICY IF EXISTS "Users can insert orders as buyers" ON public.orders;
DROP POLICY IF EXISTS "Users can view order items for their orders" ON public.order_items;
DROP POLICY IF EXISTS "Users can insert order items" ON public.order_items;
DROP POLICY IF EXISTS "Buyers can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Sellers can view all orders" ON public.orders;

-- ============================================================================
-- 6. CREATE NEW RLS POLICIES FOR ORDERS
-- ============================================================================

-- Allow users to view orders where they are the buyer
CREATE POLICY "Users can view their own purchases"
ON public.orders
FOR SELECT
USING (auth.uid() = buyer_id);

-- Allow users to view orders where they are the seller
CREATE POLICY "Users can view their own sales"
ON public.orders
FOR SELECT
USING (auth.uid() = seller_id);

-- Allow users to create orders as buyers
CREATE POLICY "Users can insert orders as buyers"
ON public.orders
FOR INSERT
WITH CHECK (auth.uid() = buyer_id);

-- Allow users to update their own purchase orders
CREATE POLICY "Users can update their own purchases"
ON public.orders
FOR UPDATE
USING (auth.uid() = buyer_id);

-- ============================================================================
-- 7. CREATE NEW RLS POLICIES FOR ORDER_ITEMS
-- ============================================================================

-- Allow users to view order items for orders they're involved in
CREATE POLICY "Users can view order items for their orders"
ON public.order_items
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
    AND (orders.buyer_id = auth.uid() OR orders.seller_id = auth.uid())
  )
);

-- Allow users to insert order items for their orders
CREATE POLICY "Users can insert order items"
ON public.order_items
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
    AND orders.buyer_id = auth.uid()
  )
);

-- ============================================================================
-- 8. GRANT NECESSARY PERMISSIONS
-- ============================================================================

GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT SELECT, INSERT ON public.order_items TO authenticated;
GRANT USAGE ON SCHEMA public TO authenticated;

-- ============================================================================
-- 9. CREATE FUNCTION TO UPDATE updated_at TIMESTAMP
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for orders table
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 10. ADD HELPFUL COMMENTS
-- ============================================================================

COMMENT ON TABLE public.orders IS 'Stores all orders/transactions between buyers and sellers';
COMMENT ON TABLE public.order_items IS 'Stores individual items within each order';
COMMENT ON COLUMN public.orders.commission_fee IS '8% platform commission fee';
COMMENT ON COLUMN public.orders.carbon_saved IS 'Total carbon emissions saved by this transaction in kg CO2';

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

-- Verify the setup
DO $$
BEGIN
  RAISE NOTICE 'Orders table RLS policies have been successfully configured!';
  RAISE NOTICE 'Users can now access their orders as buyers or sellers.';
END $$;
