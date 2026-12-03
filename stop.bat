@echo off
title SafeGuard AI - Stopping Services
echo ===================================================
echo   Stopping SafeGuard AI Services
echo ===================================================
echo.

echo Freeing Port 8000 (Backend)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":8000" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
    echo   Killed process %%a on port 8000
)

echo Freeing Port 5000 (Milestone 2 DocuIntel Engine)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5000" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
    echo   Killed process %%a on port 5000
)

echo Freeing Port 5173 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
    echo   Killed process %%a on port 5173
)

echo.
echo All SafeGuard AI services have been stopped.
timeout /t 2 /nobreak > nul
