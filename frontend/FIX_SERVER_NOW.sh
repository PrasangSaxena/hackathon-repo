#!/bin/bash

# SafaiSaathi - Quick Server Fix Script
# This script fixes the "Failed to fetch" errors by copying the server implementation
# to the correct location

echo "🔧 SafaiSaathi Server Fix"
echo "========================"
echo ""
echo "Problem: The application is calling /make-server-b9b02172/ endpoints"
echo "         but that folder is missing the index.tsx file."
echo ""
echo "Solution: Copy the server implementation to the correct location"
echo ""

# Check which server file exists
if [ -f "supabase/functions/server/index.tsx" ]; then
    SOURCE="supabase/functions/server/index.tsx"
    echo "✅ Found server implementation at: $SOURCE"
elif [ -f "supabase/functions/make-server/index.tsx" ]; then
    SOURCE="supabase/functions/make-server/index.tsx"
    echo "✅ Found server implementation at: $SOURCE"
else
    echo "❌ Error: Could not find server implementation!"
    echo "   Looked for:"
    echo "   - supabase/functions/server/index.tsx"
    echo "   - supabase/functions/make-server/index.tsx"
    exit 1
fi

TARGET="supabase/functions/make-server-b9b02172/index.tsx"

# Create target directory if it doesn't exist
mkdir -p "supabase/functions/make-server-b9b02172"

# Copy the file
echo ""
echo "📋 Copying server implementation..."
cp "$SOURCE" "$TARGET"

if [ $? -eq 0 ]; then
    echo "✅ Successfully copied server to: $TARGET"
    echo ""
    echo "🎉 Fix complete!"
    echo ""
    echo "Next steps:"
    echo "  1. Refresh your SafaiSaathi application"
    echo "  2. The errors should be gone"
    echo "  3. All features should now work:"
    echo "     ✓ Browse materials (Buyer)"
    echo "     ✓ Create listings (Seller)"
    echo "     ✓ Notifications"
    echo "     ✓ Statistics dashboard"
    echo "     ✓ Financials"
    echo "     ✓ Carbon reports"
    echo ""
else
    echo "❌ Error: Failed to copy file"
    exit 1
fi
