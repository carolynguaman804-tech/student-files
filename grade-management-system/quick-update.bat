@echo off
chcp 65001 >nul
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║          快速更新 - 只上传修改的文件                        ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set SERVER=192.168.11.51
set USER=root
set BACKEND_PATH=/var/www/grade-management-system/server
set FRONTEND_PATH=/var/www/html

echo 请选择要更新的内容：
echo.
echo [1] 只更新前端 (HTML/CSS/JS)
echo [2] 只更新后端 (Node.js)
echo [3] 更新前端 + 后端
echo [4] 只重启服务（不上传文件）
echo.
set /p choice="请输入选项 (1-4): "

if "%choice%"=="1" goto update_frontend
if "%choice%"=="2" goto update_backend
if "%choice%"=="3" goto update_both
if "%choice%"=="4" goto restart_only
goto end

:update_frontend
echo.
echo [前端更新] 上传文件...
scp public/index.html %USER%@%SERVER%:%FRONTEND_PATH%/
scp public/js/api.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
scp public/js/app.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
scp public/css/style.css %USER%@%SERVER%:%FRONTEND_PATH%/css/
echo [前端更新] 重启 Apache...
ssh %USER%@%SERVER% "systemctl reload apache2 2>/dev/null || service apache2 reload 2>/dev/null"
echo ✅ 前端更新完成！
goto end

:update_backend
echo.
echo [后端更新] 上传文件...
scp server/index.js %USER%@%SERVER%:%BACKEND_PATH%/index.js
scp server/routes/students.js %USER%@%SERVER%:%BACKEND_PATH%/routes/students.js
scp server/models/Student.js %USER%@%SERVER%:%BACKEND_PATH%/models/Student.js
echo [后端更新] 重启 PM2...
ssh %USER%@%SERVER% "pm2 restart grade-system"
echo [后端更新] 查看状态...
ssh %USER%@%SERVER% "pm2 status | grep grade-system"
echo ✅ 后端更新完成！
goto end

:update_both
echo.
echo [完整更新] 上传前端...
scp public/index.html %USER%@%SERVER%:%FRONTEND_PATH%/
scp public/js/api.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
scp public/js/app.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
scp public/css/style.css %USER%@%SERVER%:%FRONTEND_PATH%/css/
echo [完整更新] 上传后端...
scp server/index.js %USER%@%SERVER%:%BACKEND_PATH%/index.js
scp server/routes/students.js %USER%@%SERVER%:%BACKEND_PATH%/routes/students.js
scp server/models/Student.js %USER%@%SERVER%:%BACKEND_PATH%/models/Student.js
echo [完整更新] 重启服务...
ssh %USER%@%SERVER% "pm2 restart grade-system && (systemctl reload apache2 2>/dev/null || service apache2 reload 2>/dev/null)"
echo ✅ 完整更新完成！
goto end

:restart_only
echo.
echo [重启服务] 重启 PM2...
ssh %USER%@%SERVER% "pm2 restart grade-system"
echo [重启服务] 重启 Apache...
ssh %USER%@%SERVER% "systemctl reload apache2 2>/dev/null || service apache2 reload 2>/dev/null"
echo [重启服务] 查看状态...
ssh %USER%@%SERVER% "pm2 status"
echo ✅ 服务重启完成！
goto end

:end
echo.
echo 🌐 访问: http://192.168.11.51/
echo 💡 提示: 记得清除浏览器缓存 (Ctrl+Shift+R)
echo.
pause

