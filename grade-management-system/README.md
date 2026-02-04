# 🎓 学生成绩管理系统

一个功能完善、专业的学生成绩管理系统，支持成绩录入、学生管理、考试管理等功能，预留完整的数据库接口。

## ✨ 系统特点

### 🎯 核心功能
- ✅ **成绩录入管理**：支持单条和批量录入成绩
- ✅ **学生信息管理**：完整的学生档案管理
- ✅ **考试管理**：创建和管理各类考试
- ✅ **科目管理**：灵活的科目配置
- ✅ **班级管理**：班级信息和学生分配
- ✅ **统计分析**：成绩统计和排名计算
- ✅ **数据导出**：支持数据导出功能

### 🏗️ 技术架构
- **后端**: Node.js + Express
- **数据库**: MySQL
- **前端**: 原生 HTML + CSS + JavaScript
- **API**: RESTful API 设计
- **数据库连接池**: mysql2

### 📊 数据库设计
完整的数据库表结构：
- `users` - 用户表（教师/管理员）
- `students` - 学生表
- `classes` - 班级表
- `subjects` - 科目表
- `exams` - 考试表
- `grades` - 成绩表（核心表）
- `grade_statistics` - 成绩统计表
- `operation_logs` - 操作日志表

## 🚀 快速开始

### 环境要求
- Node.js >= 14.0
- MySQL >= 5.7
- npm 或 yarn

### 1. 安装依赖

```bash
cd grade-management-system
npm install
```

### 2. 配置数据库

#### 创建数据库
```bash
mysql -u root -p
```

```sql
CREATE DATABASE grade_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 导入数据库结构
```bash
mysql -u root -p grade_management < database/schema.sql
```

### 3. 配置环境变量

复制 `env.example` 为 `.env` 并修改配置：

```bash
cp env.example .env
```

编辑 `.env` 文件：
```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=grade_management

# JWT 密钥
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
```

### 4. 启动服务器

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 `http://localhost:3000` 启动

### 5. 访问系统

打开浏览器访问：`http://localhost:3000`

## 📁 项目结构

```
grade-management-system/
├── server/                      # 后端代码
│   ├── config/                  # 配置文件
│   │   └── database.js         # 数据库配置
│   ├── models/                  # 数据模型
│   │   ├── Student.js          # 学生模型
│   │   ├── Grade.js            # 成绩模型
│   │   ├── Subject.js          # 科目模型
│   │   ├── Exam.js             # 考试模型
│   │   └── Class.js            # 班级模型
│   ├── routes/                  # API 路由
│   │   ├── students.js         # 学生路由
│   │   ├── grades.js           # 成绩路由
│   │   ├── subjects.js         # 科目路由
│   │   ├── exams.js            # 考试路由
│   │   └── classes.js          # 班级路由
│   └── index.js                # 服务器入口
├── public/                      # 前端代码
│   ├── css/
│   │   └── style.css           # 样式文件
│   ├── js/
│   │   ├── api.js              # API 封装
│   │   └── app.js              # 应用逻辑
│   └── index.html              # 主页面
├── database/                    # 数据库文件
│   └── schema.sql              # 数据库结构
├── package.json                # 项目配置
├── .env.example                # 环境变量示例
└── README.md                   # 项目文档
```

## 🔌 API 接口文档

### 基础 URL
```
http://localhost:3000/api
```

### 成绩管理 API

#### 获取成绩列表
```http
GET /api/grades
Query Parameters:
  - student_id: 学生ID
  - subject_id: 科目ID
  - exam_id: 考试ID
  - class_id: 班级ID
  - page: 页码
  - limit: 每页数量
```

#### 创建成绩
```http
POST /api/grades
Body:
{
  "student_id": 1,
  "subject_id": 1,
  "exam_id": 1,
  "score": 95.5,
  "full_score": 100,
  "remarks": "表现优秀"
}
```

#### 批量创建成绩
```http
POST /api/grades/batch
Body:
{
  "grades": [
    {
      "student_id": 1,
      "subject_id": 1,
      "exam_id": 1,
      "score": 95.5,
      "full_score": 100
    },
    ...
  ]
}
```

#### 更新成绩
```http
PUT /api/grades/:id
Body:
{
  "score": 98,
  "remarks": "更新备注"
}
```

#### 删除成绩
```http
DELETE /api/grades/:id
```

#### 计算排名
```http
POST /api/grades/exam/:examId/calculate-rankings
```

### 学生管理 API

#### 获取学生列表
```http
GET /api/students
Query Parameters:
  - student_id: 学号（模糊搜索）
  - name: 姓名（模糊搜索）
  - class_id: 班级ID
  - status: 状态
  - page: 页码
  - limit: 每页数量
```

#### 创建学生
```http
POST /api/students
Body:
{
  "student_id": "2024001",
  "name": "张三",
  "gender": "male",
  "birth_date": "2008-05-15",
  "class_id": 1,
  "grade_level": 9,
  "phone": "13800138000",
  "email": "zhangsan@example.com",
  "parent_name": "张父",
  "parent_phone": "13900139000"
}
```

#### 更新学生
```http
PUT /api/students/:id
```

#### 删除学生
```http
DELETE /api/students/:id
```

### 科目管理 API

#### 获取科目列表
```http
GET /api/subjects
```

#### 创建科目
```http
POST /api/subjects
Body:
{
  "subject_code": "MATH",
  "subject_name": "数学",
  "category": "主科",
  "full_score": 150,
  "pass_score": 90,
  "credit": 5
}
```

### 考试管理 API

#### 获取考试列表
```http
GET /api/exams
```

#### 创建考试
```http
POST /api/exams
Body:
{
  "exam_name": "2024年春季期中考试",
  "exam_type": "midterm",
  "academic_year": "2023-2024",
  "semester": "second",
  "exam_date": "2024-04-15",
  "grade_level": 9
}
```

#### 获取考试统计
```http
GET /api/exams/:id/stats
```

### 班级管理 API

#### 获取班级列表
```http
GET /api/classes
```

#### 创建班级
```http
POST /api/classes
Body:
{
  "class_name": "九年级1班",
  "grade_level": 9,
  "teacher_id": 1,
  "academic_year": "2023-2024"
}
```

## 💡 使用说明

### 1. 成绩录入流程
1. 先创建考试（考试管理）
2. 确保学生和科目已存在
3. 在成绩录入页面选择学生、考试、科目
4. 输入分数并提交

### 2. 批量导入成绩
使用 API 接口 `/api/grades/batch` 可以批量导入成绩数据

### 3. 排名计算
录入成绩后，调用 `/api/grades/exam/:examId/calculate-rankings` 计算班级和年级排名

### 4. 数据统计
系统自动计算：
- 平均分
- 及格率
- 各等级人数分布
- 班级排名
- 年级排名

## 🔧 数据库接口说明

### 连接池配置
系统使用 mysql2 连接池，配置在 `server/config/database.js`：

```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
```

### 模型层设计
每个模型都提供了完整的 CRUD 操作：
- `create()` - 创建记录
- `findAll()` - 查询列表（支持筛选、分页）
- `findById()` - 根据ID查询
- `update()` - 更新记录
- `delete()` - 删除记录

### 事务支持
系统支持数据库事务操作，示例：

```javascript
await db.transaction(async (connection) => {
    // 在事务中执行多个操作
    await connection.execute(sql1, params1);
    await connection.execute(sql2, params2);
    // 自动提交或回滚
});
```

## 📊 数据库视图

系统提供了两个视图方便查询：

### 学生成绩详情视图
```sql
SELECT * FROM v_student_grades;
```

### 班级成绩统计视图
```sql
SELECT * FROM v_class_statistics;
```

## 🔐 安全建议

1. **修改默认密码**：修改 `.env` 中的数据库密码和 JWT 密钥
2. **使用 HTTPS**：生产环境建议使用 HTTPS
3. **输入验证**：所有用户输入都应进行验证
4. **SQL 注入防护**：使用参数化查询（已实现）
5. **访问控制**：建议添加用户认证和权限管理

## 🚀 部署建议

### 开发环境
```bash
npm run dev
```

### 生产环境
1. 设置 `NODE_ENV=production`
2. 使用 PM2 管理进程：
```bash
npm install -g pm2
pm2 start server/index.js --name grade-system
pm2 save
pm2 startup
```

3. 配置 Nginx 反向代理
4. 配置 SSL 证书

## 📝 待开发功能

- [ ] 用户认证和权限管理
- [ ] 数据导出（Excel/PDF）
- [ ] 成绩分析图表
- [ ] 学生成绩单打印
- [ ] 家长查询端
- [ ] 移动端适配
- [ ] 数据备份功能
- [ ] 操作日志查看

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 技术支持

如有问题，请提交 Issue 或联系开发团队。

---

**Made with ❤️ for Education**









