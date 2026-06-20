@echo off
REM Start dev server with proper error handling

cd /d C:\Users\Userr\Desktop\proctortab

echo Checking for syntax errors...
npm run build

if errorlevel 1 (
  echo.
  echo SYNTAX ERROR DETECTED - Cannot build
  pause
  exit /b 1
)

echo.
echo Build successful! Starting backend and frontend servers...
echo.

REM Start backend server in new window
start "ProctorTab Backend Server" cmd /k "npm run server"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend dev server
npm run dev

pause
