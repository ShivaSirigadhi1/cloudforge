#!/bin/bash
# =============================================================================
# CloudForge - Project Setup Script
# =============================================================================
# Run this script to set up the project for local development.
# =============================================================================

set -e

echo "Setting up CloudForge..."

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting." >&2; exit 1; }

NODE_VERSION=$(node -v | cut -d'.' -f1 | tr -d 'v')
if [ "$NODE_VERSION" -lt 22 ]; then
  echo "Node.js 22+ is required. Current version: $(node -v)"
  exit 1
fi

echo "Prerequisites check passed."

# Install dependencies
echo "Installing dependencies..."
npm install

# Copy environment file
if [ ! -f .env ]; then
  cp .env.example .env
  echo "Created .env file. Please update it with your local configuration."
fi

# Start services
echo "Starting services with Docker..."
docker-compose up -d

# Wait for services to be healthy
echo "Waiting for services to be ready..."
sleep 10

# Check health
echo "Checking service health..."
for port in 3000 3001 3002 3003; do
  if curl -s "http://localhost:$port/health" > /dev/null 2>&1; then
    echo "Service on port $port: healthy"
  else
    echo "Service on port $port: not ready yet"
  fi
done

echo ""
echo "Setup complete!"
echo ""
echo "Services available at:"
echo "  API Gateway:     http://localhost:3000"
echo "  Auth Service:    http://localhost:3001"
echo "  User Service:    http://localhost:3002"
echo "  Notification:    http://localhost:3003"
echo ""
echo "Run 'docker-compose logs -f' to view logs."
echo "Run 'npm test' to run tests."
