@echo off
chcp 65001 >nul
echo ================================
echo   上传后端代码并重启服务
echo ================================
echo.

set SERVER=192.168.11.51
set USER=root
set BACKEND_PATH=/var/www/grade-management-system/server

echo [步骤 1] 备份旧的后端文件...
ssh %USER%@%SERVER% "cp -r %BACKEND_PATH% /tmp/server_backup_$(date +%%Y%%m%%d_%%H%%M%%S) 2>/dev/null || echo '跳过备份'"

echo.
echo [步骤 2] 上传修复后的主服务文件（CORS 配置）...
scp server/index.js %USER%@%SERVER%:%BACKEND_PATH%/index.js

echo.
echo [步骤 3] 上传修复后的路由文件...
scp server/routes/students.js %USER%@%SERVER%:%BACKEND_PATH%/routes/students.js

echo.
echo [步骤 4] 上传修复后的模型文件...
scp server/models/Student.js %USER%@%SERVER%:%BACKEND_PATH%/models/Student.js

echo.
echo [步骤 5] 重启 PM2 服务...
ssh %USER%@%SERVER% "pm2 restart grade-system"

echo.
echo [步骤 6] 查看服务状态...
ssh %USER%@%SERVER% "pm2 status"

echo.
echo [步骤 7] 查看最新日志（检查是否有错误）...
ssh %USER%@%SERVER% "pm2 logs grade-system --lines 20 --nostream"

echo.
echo ================================
echo   部署完成！
echo ================================
echo.
echo 现在请测试：
echo 1. 访问 http://192.168.11.51/index.html
echo 2. 点击"添加学生"按钮
echo 3. 填写表单（包括班级名称）
echo 4. 点击"保存"
echo.
echo 如果还有问题，请运行 test-backend.bat 查看详细日志
echo.
pause

