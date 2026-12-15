@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ================================================================
echo   DIGI-PULSE D3 PRO — AUTO SCAN FOLDER SPRITES (1-KLIK)
echo ================================================================
echo.
node tools\scan_sprites.js --bump
echo.
echo Selesai! Jika ingin push ke GitHub agar HP ikut terupdate,
echo lakukan git add, commit, dan push seperti biasa.
echo.
pause
