@echo off
setlocal enabledelayedexpansion
title SafeGuard AI - Launcher

echo ===================================================
echo   SafeGuard AI -- Construction Safety Monitor
echo   Full-Stack AI Detection System
echo ===================================================
echo.

set "SCRIPT_DIR=%~dp0"
cd /d "%SCRIPT_DIR%"

echo [1/3] Checking and freeing network ports (8000, 5173)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":8000" ^| findstr "LISTENING"') do (
    echo     Freeing port 8000 (PID: %%a)...
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo     Freeing port 5173 (PID: %%a)...
    taskkill /F /PID %%a >nul 2>&1
)

echo [2/3] Verifying Python backend virtual environment...
if not exist "backend\venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment not found at backend\venv!
    echo Please run:
    echo   cd backend
    echo   python -m venv venv
    echo   venv\Scripts\activate
    echo   pip install -r requirements.txt
    pause
    exit /b 1
)

echo [3/3] Launching FastAPI Backend (port 8000)...
start "SafeGuard AI - Backend [FastAPI :8000]" cmd /k "title SafeGuard Backend && cd /d "%SCRIPT_DIR%backend" && venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000"

echo     Waiting for backend AI models to load...
powershell -NoProfile -Command ^
    "$ready = $false;" ^
    "for ($i = 0; $i -lt 30; $i++) {" ^
    "    try {" ^
    "        $res = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/health' -TimeoutSec 2 -ErrorAction Stop;" ^
    "        if ($res.status -eq 'healthy') { $ready = $true; break }" ^
    "    } catch {" ^
    "        Start-Sleep -Milliseconds 700;" ^
    "        Write-Host -NoNewline '.'" ^
    "    }" ^
    "};" ^
    "if ($ready) {" ^
    "    Write-Host ' [OK - Backend Online]' -ForegroundColor Green" ^
    "} else {" ^
    "    Write-Host ' [Warning: Backend took longer to respond, starting frontend anyway]' -ForegroundColor Yellow" ^
    "}"

echo.
echo Launching Vite Frontend (port 5173)...
start "SafeGuard AI - Frontend [Vite :5173]" cmd /k "title SafeGuard Frontend && cd /d "%SCRIPT_DIR%frontend" && npm run dev"

echo.
echo.
echo ===================================================
echo   SafeGuard AI is now RUNNING!
echo.
echo   Frontend App:   http://127.0.0.1:5173
echo   Backend API:    http://127.0.0.1:8000
echo   API Swagger:    http://127.0.0.1:8000/docs
echo.
echo   Opening SafeGuard AI in your web browser...
echo   Keep this launcher open while using SafeGuard AI.
echo   To STOP all services, type 'stop' or close this window.
echo ===================================================

timeout /t 2 /nobreak > nul
start http://127.0.0.1:5173

:monitor_loop
echo.
set /p USER_CMD="Services active. Enter 'stop' to shut down (or leave running): "
if /i "%USER_CMD%"=="stop" goto do_stop
if /i "%USER_CMD%"=="q" goto do_stop
if /i "%USER_CMD%"=="exit" goto do_stop
goto monitor_loop

:do_stop
echo Shutting down SafeGuard AI...
call "%SCRIPT_DIR%stop.bat"

