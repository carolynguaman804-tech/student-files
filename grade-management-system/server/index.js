const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const db = require('./config/database');

// 导入路由
const gradesRouter = require('./routes/grades');
const studentsRouter = require('./routes/students');
const subjectsRouter = require('./routes/subjects');
const examsRouter = require('./routes/exams');
const classesRouter = require('./routes/classes');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件 - CORS 配置（允许跨域）
app.use(cors({
    origin: '*', // 允许所有来源（生产环境建议指定具体域名）
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static('public'));

// 请求日志中间件
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// API 路由
app.use('/api/grades', gradesRouter);
app.use('/api/students', studentsRouter);
app.use('/api/subjects', subjectsRouter);
app.use('/api/exams', examsRouter);
app.use('/api/classes', classesRouter);

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: '服务运行正常',
        timestamp: new Date().toISOString()
    });
});

// 根路由
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '学生成绩管理系统 API',
        version: '1.0.0',
        endpoints: {
            grades: '/api/grades',
            students: '/api/students',
            subjects: '/api/subjects',
            exams: '/api/exams',
            classes: '/api/classes',
            health: '/api/health'
        }
    });
});

// 404 处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: '接口不存在'
    });
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 启动服务器
async function startServer() {
    try {
        // 测试数据库连接
        const dbConnected = await db.testConnection();
        if (!dbConnected) {
            console.error('❌ 数据库连接失败，请检查配置');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log('='.repeat(50));
            console.log('🎓 学生成绩管理系统已启动');
            console.log('='.repeat(50));
            console.log(`📡 服务器地址: http://localhost:${PORT}`);
            console.log(`🌐 API 文档: http://localhost:${PORT}/api`);
            console.log(`💾 数据库: ${process.env.DB_NAME}`);
            console.log(`🔧 环境: ${process.env.NODE_ENV || 'development'}`);
            console.log('='.repeat(50));
        });
    } catch (error) {
        console.error('❌ 服务器启动失败:', error);
        process.exit(1);
    }
}

// 优雅关闭
process.on('SIGTERM', () => {
    console.log('收到 SIGTERM 信号，正在关闭服务器...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('\n收到 SIGINT 信号，正在关闭服务器...');
    process.exit(0);
});

startServer();

module.exports = app;









