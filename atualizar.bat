@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   GAZETA MINAS - Atualizando noticias...
echo ============================================
python atualizar.py
if errorlevel 1 (
  echo.
  echo [ERRO] Nao foi possivel atualizar. Verifique se o Python esta instalado
  echo        e se ha conexao com a internet.
)
echo.
pause
