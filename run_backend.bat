@echo off
echo Setting up Vehicle Damage Detection Backend...

:: 1. Create directory if missing
if not exist "backend\models" (
    echo Creating backend\models...
    mkdir "backend\models"
)

:: 2. Move model file if it exists in root
if exist "trained.pt" (
    echo Moving trained.pt to backend\models...
    move "trained.pt" "backend\models\"
)

:: 3. Install dependencies
echo Installing dependencies...
pip install -r backend/requirements.txt

:: 4. Run Server
echo Starting FastAPI Server...
python -m uvicorn backend.main:app --reload --port 8000

pause
