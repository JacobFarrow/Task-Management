#!/bin/bash
# setup.sh — Run this once to initialize TaskPortal

echo ""
echo "═══════════════════════════════════════"
echo "  TaskPortal — Project Setup"
echo "═══════════════════════════════════════"
echo ""

# ── Backend ────────────────────────────────────────────────
echo "[1/4] Restoring .NET packages..."
cd backend
dotnet restore
echo ""

echo "[2/4] Running EF Core migrations..."
dotnet ef migrations add InitialCreate --output-dir Migrations
dotnet ef database update
echo ""

# ── Frontend ───────────────────────────────────────────────
echo "[3/4] Installing npm packages..."
cd ../frontend
npm install
echo ""

echo "[4/4] Setup complete!"
echo ""
echo "═══════════════════════════════════════"
echo "  To run the project, open 2 terminals:"
echo ""
echo "  Terminal 1 (API):"
echo "    cd backend && dotnet run"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend && npm run dev"
echo ""
echo "  API:      http://localhost:5000"
echo "  Swagger:  http://localhost:5000/swagger"
echo "  App:      http://localhost:5173"
echo "═══════════════════════════════════════"
echo ""
