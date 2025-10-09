#!/bin/bash

# SafaiSaathi Edge Function Deployment Script
# This script deploys the server edge function to Supabase

set -e  # Exit on error

echo "🚀 SafaiSaathi Edge Function Deployment"
echo "========================================"
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found!"
    echo ""
    echo "Please install it first:"
    echo "  npm install -g supabase"
    echo "  or"
    echo "  brew install supabase/tap/supabase"
    exit 1
fi

echo "✅ Supabase CLI found"
echo ""

# Check if logged in
if ! supabase projects list &> /dev/null; then
    echo "🔐 Not logged in to Supabase"
    echo "Running: supabase login"
    supabase login
fi

echo "✅ Logged in to Supabase"
echo ""

# Link to project
PROJECT_REF="deeeyavryyjcokwkialq"
echo "🔗 Linking to project: $PROJECT_REF"

supabase link --project-ref $PROJECT_REF

echo "✅ Project linked"
echo ""

# Deploy the edge function
echo "📦 Deploying edge function 'server'..."
echo ""

supabase functions deploy server --no-verify-jwt

echo ""
echo "✅ Edge function deployed successfully!"
echo ""

# Test the deployment
echo "🧪 Testing deployment..."
HEALTH_URL="https://$PROJECT_REF.supabase.co/functions/v1/make-server-b9b02172/health"

echo "Testing: $HEALTH_URL"
RESPONSE=$(curl -s $HEALTH_URL)

if echo "$RESPONSE" | grep -q "ok"; then
    echo "✅ Health check passed!"
    echo "Response: $RESPONSE"
else
    echo "⚠️  Health check returned unexpected response:"
    echo "$RESPONSE"
fi

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "Your Edge Function is now available at:"
echo "  https://$PROJECT_REF.supabase.co/functions/v1/make-server-b9b02172/"
echo ""
echo "Next steps:"
echo "  1. Refresh your SafaiSaathi application"
echo "  2. The errors should be gone and all features should work"
echo "  3. Check Edge Function logs in Supabase Dashboard if you see any issues"
echo ""
