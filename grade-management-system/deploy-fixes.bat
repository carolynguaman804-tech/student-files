@echo off
chcp 65001 >nul
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║          部署成绩管理系统修复                               ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set SERVER=192.168.11.51
set USER=root
set BACKEND_PATH=/var/www/html/server
set FRONTEND_PATH=/var/www/html
set DB_PATH=/var/www/html/database

echo 📦 准备上传修复文件...
echo.

echo [1/4] 上传前端文件...
scp public/js/app.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
if errorlevel 1 (
    echo ❌ 前端文件上传失败！
    goto error
)
echo ✅ 前端文件上传成功

echo.
echo [2/4] 上传后端路由...
scp server/routes/grades.js %USER%@%SERVER%:%BACKEND_PATH%/routes/
if errorlevel 1 (
    echo ❌ 后端路由上传失败！
    goto error
)
echo ✅ 后端路由上传成功

echo.
echo [3/4] 上传后端模型...
scp server/models/Grade.js %USER%@%SERVER%:%BACKEND_PATH%/models/
if errorlevel 1 (
    echo ❌ 后端模型上传失败！
    goto error
)
echo ✅ 后端模型上传成功

echo.
echo [4/4] 上传数据库修复脚本...
scp database/fix_recorded_by.sql %USER%@%SERVER%:%DB_PATH%/
if errorlevel 1 (
    echo ⚠️  数据库脚本上传失败（可选）
) else (
    echo ✅ 数据库脚本上传成功
)

echo.
echo ════════════════════════════════════════════════════════════
echo 文件上传完成！现在需要执行以下步骤：
echo ════════════════════════════════════════════════════════════
echo.
echo 📋 步骤 1: 运行数据库修复脚本（如果需要）
echo    命令: mysql -u root -p grade_management ^< /var/www/html/database/fix_recorded_by.sql
echo.
echo 📋 步骤 2: 重启后端服务
echo.

set /p restart="是否现在重启后端服务？(Y/N): "
if /i "%restart%"=="Y" goto restart_service
if /i "%restart%"=="y" goto restart_service
goto manual_steps

:restart_service
echo.
echo 🔄 重启 PM2 服务...
ssh %USER%@%SERVER% "pm2 restart grade-system"
if errorlevel 1 (
    echo ❌ PM2 重启失败！
    goto manual_steps
)
echo ✅ PM2 服务重启成功

echo.
echo 🔄 重新加载 Apache...
ssh %USER%@%SERVER% "systemctl reload apache2 2>/dev/null || service apache2 reload 2>/dev/null"
echo ✅ Apache 重新加载成功

echo.
echo 📊 查看服务状态...
ssh %USER%@%SERVER% "pm2 status | grep grade-system"

echo.
echo ════════════════════════════════════════════════════════════
echo ✅ 部署完成！
echo ════════════════════════════════════════════════════════════
goto end

:manual_steps
echo.
echo ════════════════════════════════════════════════════════════
echo 📝 手动执行步骤：
echo ════════════════════════════════════════════════════════════
echo.
echo 1. 连接到服务器:
echo    ssh %USER%@%SERVER%
echo.
echo 2. 运行数据库修复脚本（如果需要）:
echo    mysql -u root -p grade_management ^< /var/www/html/database/fix_recorded_by.sql
echo.
echo 3. 重启 PM2 服务:
echo    pm2 restart grade-system
echo.
echo 4. 查看服务状态:
echo    pm2 logs grade-system --lines 50
echo.
goto end

:error
echo.
echo ════════════════════════════════════════════════════════════
echo ❌ 部署失败！
echo ════════════════════════════════════════════════════════════
echo.
echo 可能的原因：
echo - SSH 连接失败
echo - 服务器路径不正确
echo - 权限不足
echo.
echo 请检查：
echo 1. 服务器地址: %SERVER%
echo 2. 用户名: %USER%
echo 3. 后端路径: %BACKEND_PATH%
echo 4. 前端路径: %FRONTEND_PATH%
echo.
goto end

:end
echo.
echo 🌐 访问: http://%SERVER%/
echo 💡 提示: 记得清除浏览器缓存 (Ctrl+Shift+R)
echo.
echo 📖 查看详细测试指南: walkthrough.md
echo.
pause
