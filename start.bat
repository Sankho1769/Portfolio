@echo off
title CrewMind Mission Control
color 0B
cls
echo.
echo  ===================================================
echo   C R E W M I N D  v2.0  -  MISSION CONTROL SYSTEM
echo  ===================================================
echo.
echo  [1/4] Checking Python...
python --version 2>nul
if errorlevel 1 (
    echo  ERROR: Python not found. Install from python.org
    pause & exit
)

echo  [2/4] Installing dependencies...
pip install fastapi "uvicorn[standard]" opencv-python deepface tf-keras numpy ^
  librosa sounddevice vaderSentiment requests python-multipart aiofiles pydantic ^
  2>nul | findstr /i "error\|already satisfied\|successfully" 2>nul

echo  [3/4] Checking Ollama (optional)...
curl -s http://localhost:11434/api/tags >nul 2>&1
if errorlevel 1 (
    echo  NOTE: Ollama not running. System will use built-in responses.
    echo  To enable Phi LLM: install Ollama and run 'ollama pull phi'
) else (
    echo  Ollama detected. Pulling phi model if needed...
    ollama pull phi 2>nul
)

echo  [4/4] Starting CrewMind backend...
echo.
echo  ===================================================
echo   Dashboard:   http://127.0.0.1:8000/app/dashboard.html
echo   Astronaut:   http://127.0.0.1:8000/app/astronaut.html
echo   API Docs:    http://127.0.0.1:8000/docs
echo  ===================================================
echo.

cd /d "%~dp0"
start "" "http://127.0.0.1:8000/app/astronaut.html"
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload

pause
