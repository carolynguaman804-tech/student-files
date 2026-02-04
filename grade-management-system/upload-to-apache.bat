@echo off
chcp 65001 >nul
echo ================================
echo   上传到 Apache 目录
echo ================================
echo.

set SERVER=192.168.11.51
set USER=root
set APACHE_ROOT=/var/www/html

echo Apache 根目录: %APACHE_ROOT%
echo.

echo [步骤 1] 检查当前 Apache 目录的文件...
ssh %USER%@%SERVER% "ls -lh %APACHE_ROOT%/"

echo.
echo [步骤 2] 检查旧的 index.html 是否有 script 标签...
ssh %USER%@%SERVER% "grep -c 'script src' %APACHE_ROOT%/index.html 2>/dev/null || echo '0'"

echo.
echo [步骤 3] 删除旧文件...
ssh %USER%@%SERVER% "rm -rf %APACHE_ROOT%/index.html %APACHE_ROOT%/js %APACHE_ROOT%/css %APACHE_ROOT%/diagnose*.html"

echo.
echo [步骤 4] 创建目录...
ssh %USER%@%SERVER% "mkdir -p %APACHE_ROOT%/js %APACHE_ROOT%/css"

echo.
echo [步骤 5] 上传新文件...
scp public/index.html %USER%@%SERVER%:%APACHE_ROOT%/
scp public/diagnose-detail.html %USER%@%SERVER%:%APACHE_ROOT%/
scp public/js/api.js %USER%@%SERVER%:%APACHE_ROOT%/js/
scp public/js/app.js %USER%@%SERVER%:%APACHE_ROOT%/js/
scp public/css/style.css %USER%@%SERVER%:%APACHE_ROOT%/css/

echo.
echo [步骤 6] 设置权限...
ssh %USER%@%SERVER% "chown -R www-data:www-data %APACHE_ROOT% 2>/dev/null || chown -R apache:apache %APACHE_ROOT% 2>/dev/null || chmod -R 755 %APACHE_ROOT%"

echo.
echo [步骤 7] 验证上传...
echo.
echo 检查 index.html 的 script 标签：
ssh %USER%@%SERVER% "grep 'script src' %APACHE_ROOT%/index.html"
echo.
echo 检查文件大小：
ssh %USER%@%SERVER% "ls -lh %APACHE_ROOT%/index.html %APACHE_ROOT%/js/api.js %APACHE_ROOT%/js/app.js"

echo.
echo [步骤 8] 重启 Apache（清除缓存）...
ssh %USER%@%SERVER% "systemctl reload apache2 || service apache2 reload || systemctl reload httpd || service httpd reload"

echo.
echo ================================
echo   上传完成！
echo ================================
echo.
echo 现在请：
echo 1. 访问 http://192.168.11.51/index.html
echo 2. 按 Ctrl+Shift+Delete 清除浏览器缓存
echo 3. 按 Ctrl+Shift+R 强制刷新
echo.
echo 如果还是旧版本，请检查：
echo - 浏览器是否真的清除了缓存
echo - Apache 配置的 DocumentRoot 是否是 /var/www/html
echo.
pause





