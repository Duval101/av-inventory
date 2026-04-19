#!/bin/bash
set -e

echo "=== AV Inventory Installation ==="

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "Node.js is required but not installed."
    echo "Install it with: curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && sudo apt-get install -y nodejs"
    exit 1
fi

echo "Node.js version: $(node --version)"

# Install dependencies
echo "Installing dependencies..."
npm ci

# Build the app
echo "Building the app..."
NODE_OPTIONS="--max-old-space-size=4096" npm run build

echo ""
echo "=== Installation Complete ==="
echo ""
echo "To run the app, you have two options:"
echo ""
echo "1. Development server (with hot reload):"
echo "   npm run dev -- --host 0.0.0.0"
echo ""
echo "2. Production (serve the dist folder with any web server):"
echo "   npm run preview -- --host 0.0.0.0"
echo "   Or use nginx/apache to serve the 'dist' folder"
echo ""
