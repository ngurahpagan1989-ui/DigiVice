@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ================================================================
echo   MEMBUKA DIGI-PULSE D3 PRO — DEV SPRITE STUDIO (LOKAL)
echo ================================================================
echo Memindai folder sprites terlebih dahulu...
node tools\scan_sprites.js
echo.
start "" "http://127.0.0.1:8765/?dev=1"
node tools\dev_server.js
pause
