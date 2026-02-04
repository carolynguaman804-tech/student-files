# 🚀 服务器部署指南

## 快速部署步骤

### 方法一：使用部署脚本（推荐）

1. **运行部署脚本**
   ```bash
   .\deploy-fixes.bat
   ```

2. **按照提示操作**
   - 输入服务器密码
   - 选择是否重启服务

### 方法二：手动上传文件

如果脚本无法使用，请按以下步骤手动上传：

#### 1️⃣ 上传前端文件

```bash
scp public/js/app.js root@192.168.11.51:/var/www/html/js/
```

#### 2️⃣ 上传后端路由

```bash
scp server/routes/grades.js root@192.168.11.51:/var/www/html/server/routes/
```

#### 3️⃣ 上传后端模型

```bash
scp server/models/Grade.js root@192.168.11.51:/var/www/html/server/models/
```

#### 4️⃣ 上传数据库修复脚本

```bash
scp database/fix_recorded_by.sql root@192.168.11.51:/var/www/html/database/
```

---

## 服务器端操作

上传完成后，需要在服务器上执行以下操作：

### 1️⃣ 连接到服务器

```bash
ssh root@192.168.11.51
```

### 2️⃣ 运行数据库修复脚本（如果需要）

```bash
mysql -u root -p grade_management < /var/www/html/database/fix_recorded_by.sql
```

或者直接在 MySQL 中执行：

```bash
mysql -u root -p
```

然后运行：

```sql
USE grade_management;
ALTER TABLE grades MODIFY COLUMN recorded_by INT NULL COMMENT '录入人ID';
DESCRIBE grades;
```

### 3️⃣ 重启后端服务

```bash
pm2 restart grade-system
```

### 4️⃣ 查看服务状态

```bash
pm2 status
pm2 logs grade-system --lines 50
```

### 5️⃣ 重新加载 Apache（可选）

```bash
systemctl reload apache2
# 或
service apache2 reload
```

---

## 验证部署

### 1. 检查文件是否上传成功

在服务器上运行：

```bash
# 检查前端文件
ls -lh /var/www/html/js/app.js

# 检查后端文件
ls -lh /var/www/html/server/routes/grades.js
ls -lh /var/www/html/server/models/Grade.js
```

### 2. 查看后端日志

```bash
pm2 logs grade-system --lines 100
```

查找以下日志：
- `创建成绩数据:` - 表示接收到请求
- `执行SQL插入，参数:` - 表示正在执行数据库操作
- `成绩创建成功，ID:` - 表示成功创建

### 3. 测试功能

1. 打开浏览器访问：`http://192.168.11.51/`
2. 按 `Ctrl+Shift+R` 强制刷新（清除缓存）
3. 打开开发者工具（F12）
4. 进入"成绩录入"页面
5. 填写表单并提交
6. 查看控制台日志和通知消息

---

## 修改的文件列表

| 文件路径 | 服务器路径 | 说明 |
|---------|-----------|------|
| `public/js/app.js` | `/var/www/html/js/app.js` | 前端验证和日志 |
| `server/routes/grades.js` | `/var/www/html/server/routes/grades.js` | 后端路由增强 |
| `server/models/Grade.js` | `/var/www/html/server/models/Grade.js` | 数据模型优化 |
| `database/fix_recorded_by.sql` | `/var/www/html/database/fix_recorded_by.sql` | 数据库修复脚本 |

---

## 常见问题

### ❓ SCP 上传失败

**原因：** SSH 连接问题或权限不足

**解决方案：**
1. 检查 SSH 连接：`ssh root@192.168.11.51`
2. 确认服务器路径是否正确
3. 检查文件权限

### ❓ PM2 重启失败

**原因：** PM2 进程名称不正确或服务未运行

**解决方案：**
```bash
# 查看所有 PM2 进程
pm2 list

# 使用正确的进程名称重启
pm2 restart <实际的进程名称>
```

### ❓ 数据库修复脚本执行失败

**原因：** 数据库连接问题或权限不足

**解决方案：**
1. 确认 MySQL 服务正在运行：`systemctl status mysql`
2. 检查数据库用户权限
3. 手动在 MySQL 中执行 SQL 语句

### ❓ 浏览器显示旧版本

**原因：** 浏览器缓存

**解决方案：**
1. 按 `Ctrl+Shift+R` 强制刷新
2. 清除浏览器缓存
3. 使用隐私/无痕模式测试

---

## 快速命令参考

### 一键部署（需要在本地运行）

```bash
# 上传所有文件
scp public/js/app.js root@192.168.11.51:/var/www/html/js/ && \
scp server/routes/grades.js root@192.168.11.51:/var/www/html/server/routes/ && \
scp server/models/Grade.js root@192.168.11.51:/var/www/html/server/models/ && \
scp database/fix_recorded_by.sql root@192.168.11.51:/var/www/html/database/
```

### 一键重启服务（需要在服务器上运行）

```bash
pm2 restart grade-system && systemctl reload apache2
```

---

## 📞 需要帮助？

如果部署过程中遇到问题：

1. 查看后端日志：`pm2 logs grade-system`
2. 查看浏览器控制台（F12）
3. 检查服务器错误日志：`tail -f /var/log/apache2/error.log`
4. 查看 MySQL 错误日志：`tail -f /var/log/mysql/error.log`

---

## ✅ 部署成功标志

- ✅ 文件上传成功，无错误提示
- ✅ PM2 服务状态显示 "online"
- ✅ 浏览器控制台显示新的日志消息
- ✅ 成绩录入功能正常工作
- ✅ 数据库中有新的成绩记录
