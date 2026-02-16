@echo off
echo Starting Vehicle Damage Detection Frontend...
cd frontend
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)
npm run dev
pause
