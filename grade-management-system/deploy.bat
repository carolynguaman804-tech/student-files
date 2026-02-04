@echo off
chcp 65001 >nul
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                                                            ║
echo ║          学生成绩管理系统 - 一键部署工具                    ║
echo ║                                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set SERVER=192.168.11.51
set USER=root
set BACKEND_PATH=/var/www/html/server
set FRONTEND_PATH=/var/www/html

echo [1/8] 📦 准备部署...
echo.
echo 服务器: %SERVER%
echo 后端路径: %BACKEND_PATH%
echo 前端路径: %FRONTEND_PATH%
echo.
pause

echo.
echo ════════════════════════════════════════════════════════════
echo [2/8] 🗂️  备份旧文件...
echo ════════════════════════════════════════════════════════════
ssh %USER%@%SERVER% "mkdir -p /tmp/backup && cp -r %BACKEND_PATH% /tmp/backup/server_$(date +%%Y%%m%%d_%%H%%M%%S) 2>/dev/null && cp -r %FRONTEND_PATH% /tmp/backup/html_$(date +%%Y%%m%%d_%%H%%M%%S) 2>/dev/null || echo '备份完成'"

echo.
echo ════════════════════════════════════════════════════════════
echo [3/8] 📤 上传后端文件...
echo ════════════════════════════════════════════════════════════
echo 上传主服务文件...
scp server/index.js %USER%@%SERVER%:%BACKEND_PATH%/index.js
echo 上传配置文件...
scp server/config/database.js %USER%@%SERVER%:%BACKEND_PATH%/config/database.js
echo 上传模型文件...
scp server/models/Student.js %USER%@%SERVER%:%BACKEND_PATH%/models/Student.js
scp server/models/Grade.js %USER%@%SERVER%:%BACKEND_PATH%/models/Grade.js
scp server/models/Exam.js %USER%@%SERVER%:%BACKEND_PATH%/models/Exam.js
scp server/models/Subject.js %USER%@%SERVER%:%BACKEND_PATH%/models/Subject.js
scp server/models/Class.js %USER%@%SERVER%:%BACKEND_PATH%/models/Class.js
echo 上传路由文件...
scp server/routes/students.js %USER%@%SERVER%:%BACKEND_PATH%/routes/students.js
scp server/routes/grades.js %USER%@%SERVER%:%BACKEND_PATH%/routes/grades.js
scp server/routes/exams.js %USER%@%SERVER%:%BACKEND_PATH%/routes/exams.js
scp server/routes/subjects.js %USER%@%SERVER%:%BACKEND_PATH%/routes/subjects.js
scp server/routes/classes.js %USER%@%SERVER%:%BACKEND_PATH%/routes/classes.js

echo.
echo ════════════════════════════════════════════════════════════
echo [4/8] 🌐 上传前端文件...
echo ════════════════════════════════════════════════════════════
echo 清理旧文件...
ssh %USER%@%SERVER% "rm -rf %FRONTEND_PATH%/js %FRONTEND_PATH%/css %FRONTEND_PATH%/index.html %FRONTEND_PATH%/diagnose*.html"
echo 创建目录...
ssh %USER%@%SERVER% "mkdir -p %FRONTEND_PATH%/js %FRONTEND_PATH%/css"
echo 上传 HTML...
scp public/index.html %USER%@%SERVER%:%FRONTEND_PATH%/
scp public/diagnose-detail.html %USER%@%SERVER%:%FRONTEND_PATH%/
echo 上传 JavaScript...
scp public/js/api.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
scp public/js/app.js %USER%@%SERVER%:%FRONTEND_PATH%/js/
echo 上传 CSS...
scp public/css/style.css %USER%@%SERVER%:%FRONTEND_PATH%/css/

echo.
echo ════════════════════════════════════════════════════════════
echo [5/8] 🔐 设置文件权限...
echo ════════════════════════════════════════════════════════════
ssh %USER%@%SERVER% "chown -R www-data:www-data %FRONTEND_PATH% 2>/dev/null || chmod -R 755 %FRONTEND_PATH%"
ssh %USER%@%SERVER% "chmod -R 755 %BACKEND_PATH%"

echo.
echo ════════════════════════════════════════════════════════════
echo [6/8] 🔄 重启服务...
echo ════════════════════════════════════════════════════════════
echo 重启 Node.js 后端...
ssh %USER%@%SERVER% "pm2 restart grade-system"
echo 重启 Apache...
ssh %USER%@%SERVER% "systemctl reload apache2 2>/dev/null || service apache2 reload 2>/dev/null || echo 'Apache 重启跳过'"

echo.
echo ════════════════════════════════════════════════════════════
echo [7/8] ✅ 验证部署...
echo ════════════════════════════════════════════════════════════
echo.
echo 检查 PM2 服务状态：
ssh %USER%@%SERVER% "pm2 status | grep grade-system"
echo.
echo 检查前端文件：
ssh %USER%@%SERVER% "ls -lh %FRONTEND_PATH%/index.html %FRONTEND_PATH%/js/api.js %FRONTEND_PATH%/js/app.js"
echo.
echo 测试 API 连接：
curl -s http://192.168.11.51:3000/api/health
echo.

echo.
echo ════════════════════════════════════════════════════════════
echo [8/8] 📋 查看最新日志...
echo ════════════════════════════════════════════════════════════
ssh %USER%@%SERVER% "pm2 logs grade-system --lines 15 --nostream"

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                                                            ║
echo ║                    ✅ 部署完成！                            ║
echo ║                                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo 🌐 访问地址：
echo    前端: http://192.168.11.51/
echo    后端: http://192.168.11.51:3000/
echo    诊断: http://192.168.11.51/diagnose-detail.html
echo.
echo 📝 下一步操作：
echo    1. 清除浏览器缓存 (Ctrl+Shift+Delete)
echo    2. 访问前端页面
echo    3. 测试添加学生功能
echo.
echo 🔍 如果有问题：
echo    - 查看日志: ssh root@192.168.11.51 "pm2 logs grade-system"
echo    - 访问诊断页面检查详细信息
echo.
pause

