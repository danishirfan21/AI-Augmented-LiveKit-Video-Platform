@echo off

echo Starting LiveKit AI Meeting Platform Backend...

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Check if .env exists
if not exist ".env" (
    echo Error: .env file not found!
    echo Please create .env file from .env.example and add your credentials.
    exit /b 1
)

REM Install/update dependencies
echo Installing dependencies...
pip install -q -r requirements.txt

REM Start the server
echo Starting FastAPI server on http://localhost:8000...
python main.py
