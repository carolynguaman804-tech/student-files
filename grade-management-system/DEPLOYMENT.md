# 🚀 后端接口对接部署指南

## 📋 部署方案

### 方案一：前后端同服务器部署（推荐）

#### 架构图
```
服务器 (例如: example.com)
├── Nginx (端口 80/443)
│   ├── / → 前端静态文件
│   └── /api → 反向代理到后端 (localhost:3000)
└── Node.js 后端 (端口 3000)
```

#### 步骤：

##### 1. 上传项目到服务器
```bash
# 使用 SCP 或 FTP 上传整个项目
scp -r grade-management-system root@你的服务器IP:/var/www/

# 或使用 Git
cd /var/www/
git clone 你的仓库地址
```

##### 2. 安装依赖
```bash
cd /var/www/grade-management-system
npm install --production
```

##### 3. 配置环境变量
```bash
# 创建 .env 文件
nano .env
```

```env
PORT=3000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=grade_management

JWT_SECRET=生产环境密钥
JWT_EXPIRE=7d

CORS_ORIGIN=http://你的域名
```

##### 4. 初始化数据库
```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE grade_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 导入数据库结构
mysql -u root -p grade_management < database/schema.sql
```

##### 5. 使用 PM2 启动后端
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start server/index.js --name grade-system

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs grade-system
```

##### 6. 配置 Nginx
```bash
# 编辑 Nginx 配置
nano /etc/nginx/sites-available/grade-system
```

```nginx
server {
    listen 80;
    server_name 你的域名或IP;

    # 前端静态文件
    location / {
        root /var/www/grade-management-system/public;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 反向代理
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        root /var/www/grade-management-system/public;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# 启用配置
ln -s /etc/nginx/sites-available/grade-system /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重启 Nginx
systemctl restart nginx
```

##### 7. 修改前端 API 配置
由于使用 Nginx 反向代理，前端直接使用相对路径：

编辑 `public/js/api.js`：
```javascript
// 使用相对路径，Nginx 会自动转发到后端
const API_BASE_URL = '/api';
```

---

### 方案二：前后端分离部署

#### 架构图
```
前端服务器 (例如: www.example.com)
└── Nginx → 静态文件

后端服务器 (例如: api.example.com)
└── Node.js (端口 3000)
```

#### 步骤：

##### 1. 部署后端服务器

```bash
# 上传后端代码
cd /var/www/
git clone 你的仓库地址
cd grade-management-system

# 安装依赖
npm install --production

# 配置 .env
nano .env
```

```env
PORT=3000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=grade_management

# 允许跨域（重要！）
CORS_ORIGIN=http://你的前端域名
```

##### 2. 修改后端 CORS 配置

编辑 `server/index.js`，确保 CORS 配置正确：

```javascript
// 中间件
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));
```

##### 3. 启动后端
```bash
pm2 start server/index.js --name grade-api
pm2 save
```

##### 4. 配置后端 Nginx（可选，用于 HTTPS）
```nginx
server {
    listen 80;
    server_name api.example.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        
        # CORS 头（如果后端已配置可省略）
        add_header Access-Control-Allow-Origin *;
        add_header Access-Control-Allow-Methods 'GET, POST, PUT, DELETE, OPTIONS';
        add_header Access-Control-Allow-Headers 'Content-Type, Authorization';
    }
}
```

##### 5. 部署前端

将 `public` 目录上传到前端服务器：

```bash
# 上传前端文件
scp -r public/* root@前端服务器IP:/var/www/html/
```

##### 6. 修改前端 API 地址

编辑 `public/js/api.js`：
```javascript
// 指向后端服务器地址
const API_BASE_URL = 'http://api.example.com/api';
// 或使用 IP
// const API_BASE_URL = 'http://后端服务器IP:3000/api';
```

---

## 🔧 配置 HTTPS（推荐）

### 使用 Let's Encrypt 免费证书

```bash
# 安装 Certbot
apt install certbot python3-certbot-nginx

# 获取证书
certbot --nginx -d 你的域名

# 自动续期
certbot renew --dry-run
```

Nginx 配置会自动更新为 HTTPS：
```nginx
server {
    listen 443 ssl;
    server_name 你的域名;

    ssl_certificate /etc/letsencrypt/live/你的域名/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/你的域名/privkey.pem;

    # ... 其他配置
}
```

修改前端 API 地址为 HTTPS：
```javascript
const API_BASE_URL = 'https://你的域名/api';
```

---

## 🧪 测试接口连接

### 1. 测试后端是否运行
```bash
# 在服务器上测试
curl http://localhost:3000/api/health

# 应该返回
{"success":true,"message":"服务运行正常","timestamp":"..."}
```

### 2. 测试外网访问
```bash
# 在本地测试
curl http://你的服务器IP:3000/api/health
```

### 3. 测试前端连接
打开浏览器控制台（F12），查看网络请求：
- 访问你的网站
- 查看是否有 API 请求
- 检查请求状态码（应该是 200）

---

## 🐛 常见问题排查

### 问题1：跨域错误（CORS）
```
Access to fetch at 'http://...' from origin 'http://...' has been blocked by CORS policy
```

**解决方案：**
1. 检查后端 `.env` 中的 `CORS_ORIGIN` 配置
2. 确保后端使用了 `cors` 中间件
3. 如果使用 Nginx，添加 CORS 头

### 问题2：连接被拒绝
```
Failed to fetch
net::ERR_CONNECTION_REFUSED
```

**解决方案：**
1. 检查后端是否启动：`pm2 status`
2. 检查防火墙：`ufw allow 3000`
3. 检查端口占用：`netstat -tlnp | grep 3000`

### 问题3：404 Not Found
```
GET http://...api/grades 404 (Not Found)
```

**解决方案：**
1. 检查 API 地址是否正确
2. 检查 Nginx 反向代理配置
3. 查看后端日志：`pm2 logs grade-system`

### 问题4：数据库连接失败
```
❌ 数据库连接失败
```

**解决方案：**
1. 检查 MySQL 是否运行：`systemctl status mysql`
2. 检查数据库配置：`.env` 文件
3. 测试数据库连接：`mysql -u root -p`
4. 检查数据库是否存在：`SHOW DATABASES;`

---

## 📝 快速配置清单

### ✅ 后端部署检查清单
- [ ] 上传代码到服务器
- [ ] 安装 Node.js 依赖
- [ ] 配置 .env 文件
- [ ] 创建并初始化数据库
- [ ] 使用 PM2 启动服务
- [ ] 配置防火墙开放端口
- [ ] 测试 API 接口

### ✅ 前端部署检查清单
- [ ] 上传前端文件
- [ ] 修改 API_BASE_URL
- [ ] 配置 Nginx
- [ ] 测试页面访问
- [ ] 测试 API 调用

### ✅ 安全检查清单
- [ ] 修改数据库密码
- [ ] 修改 JWT_SECRET
- [ ] 配置 HTTPS
- [ ] 配置防火墙
- [ ] 限制数据库远程访问

---

## 🎯 推荐配置

### 小型项目（单服务器）
```
推荐：方案一（前后端同服务器）
- 简单易维护
- 无跨域问题
- 成本低
```

### 中大型项目（多服务器）
```
推荐：方案二（前后端分离）
- 可独立扩展
- 负载均衡
- CDN 加速前端
```

---

## 📞 需要帮助？

如果遇到问题，请提供：
1. 错误信息截图
2. 浏览器控制台日志
3. 后端日志：`pm2 logs grade-system`
4. Nginx 日志：`tail -f /var/log/nginx/error.log`

---

**祝部署顺利！🎉**









