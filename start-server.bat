@echo off
set PATH=%TEMP%\node\node-v24.18.0-win-x64;%PATH%
echo Starting Beach Tent server...
echo.
echo Open: http://localhost:3000
echo Staff: http://localhost:3000/staff.html
echo Admin: http://localhost:3000/admin-foto.html
echo.
node server.js
pause
