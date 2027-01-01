@echo off
cd /d "%~dp0"
set "PHP_DIR=C:\Users\shizu\.gemini\antigravity\brain\c8b0525b-22a3-4015-9a83-443b60447751\scratch\runtime\php86"
set "PATH=%PHP_DIR%;%PATH%"
"%PHP_DIR%\php.exe" artisan serve --host=127.0.0.1 --port=5188
