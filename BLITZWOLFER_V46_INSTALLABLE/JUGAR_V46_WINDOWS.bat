@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0JUGAR_V46_WINDOWS.ps1"
if errorlevel 1 (
 echo.
 echo No se pudo completar la instalacion. Revisa los mensajes anteriores.
 pause
)
