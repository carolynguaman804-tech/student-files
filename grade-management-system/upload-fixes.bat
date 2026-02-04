@echo off
chcp 65001 >nul
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║          上传所有修复文件到服务器                           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

set SERVER=192.168.11.51
set USER=root
set BACKEND_PATH=/var/www/html/server
set FRONTEND_PATH=/var/www/html

echo 📦 上传修复后的文件...
echo.

echo [1/12] 上传 app.js (前端主文件)...
scp public/js/app.js %USER%@%SERVER%:%FRONTEND_PATH%/js/

echo [2/12] 上传 index.html (首页)...
scp public/index.html %USER%@%SERVER%:%FRONTEND_PATH%/

echo [3/12] 上传 Grade.js (成绩模型)...
scp server/models/Grade.js %USER%@%SERVER%:%BACKEND_PATH%/models/

echo [4/12] 上传 Student.js (学生模型)...
scp server/models/Student.js %USER%@%SERVER%:%BACKEND_PATH%/models/

echo [5/12] 上传 Class.js (班级模型)...
scp server/models/Class.js %USER%@%SERVER%:%BACKEND_PATH%/models/

echo [6/12] 上传 Exam.js (考试模型)...
scp server/models/Exam.js %USER%@%SERVER%:%BACKEND_PATH%/models/

echo [7/12] 上传 Subject.js (科目模型)...
scp server/models/Subject.js %USER%@%SERVER%:%BACKEND_PATH%/models/

echo [8/12] 上传 grades.js (成绩路由)...
scp server/routes/grades.js %USER%@%SERVER%:%BACKEND_PATH%/routes/

echo [9/12] 上传 students.js (学生路由)...
scp server/routes/students.js %USER%@%SERVER%:%BACKEND_PATH%/routes/

echo [10/12] 上传 subjects.js (科目路由)...
scp server/routes/subjects.js %USER%@%SERVER%:%BACKEND_PATH%/routes/

echo [11/12] 上传 exams.js (考试路由)...
scp server/routes/exams.js %USER%@%SERVER%:%BACKEND_PATH%/routes/

echo [12/12] 上传 classes.js (班级路由)...
scp server/routes/classes.js %USER%@%SERVER%:%BACKEND_PATH%/routes/

echo.
echo ✅ 所有文件上传完成！
echo.
echo 现在需要重启后端服务：
echo.

set /p restart="是否现在重启后端服务？(Y/N): "
if /i "%restart%"=="Y" goto restart_service
if /i "%restart%"=="y" goto restart_service
goto manual_steps

:restart_service
echo.
echo 🔄 重启 PM2 服务...
ssh %USER%@%SERVER% "pm2 restart grade-system"
echo ✅ PM2 服务重启成功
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
echo 📝 手动重启步骤：
echo ════════════════════════════════════════════════════════════
echo.
echo 1. 连接到服务器:
echo    ssh %USER%@%SERVER%
echo.
echo 2. 重启 PM2 服务:
echo    pm2 restart grade-system
echo.
echo 3. 查看服务状态:
echo    pm2 logs grade-system --lines 50
echo.
goto end

:end
echo.
echo 🌐 访问: http://%SERVER%/
echo 💡 提示: 记得清除浏览器缓存 (Ctrl+Shift+R)
echo.
echo 📖 修复说明:
echo    - 修复了所有 Model 的 undefined 参数问题
echo    - 修复了前端表单显示 "undefined" 的问题
echo    - 现在所有的创建和更新操作都应该正常工作
echo.
pause
