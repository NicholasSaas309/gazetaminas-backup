@echo off
chcp 65001 >nul
cd /d "%~dp0jornal"
echo ============================================
echo   GAZETA MINAS - Servidor local
echo   Abra no navegador: http://localhost:8000
echo   (feche esta janela para parar o servidor)
echo ============================================
start "" "http://localhost:8000"
python -m http.server 8000
