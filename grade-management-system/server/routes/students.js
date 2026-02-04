const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// 获取学生列表
router.get('/', async (req, res) => {
    try {
        const options = {
            student_id: req.query.student_id,
            name: req.query.name,
            class_name: req.query.class_name,
            status: req.query.status,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 20
        };

        const students = await Student.findAll(options);
        const total = await Student.count(options);

        res.json({
            success: true,
            data: students,
            pagination: {
                page: options.page,
                limit: options.limit,
                total: total,
                totalPages: Math.ceil(total / options.limit)
            }
        });
    } catch (error) {
        console.error('获取学生列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取学生列表失败',
            error: error.message
        });
    }
});

// 获取单个学生
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: '学生不存在'
            });
        }
        res.json({
            success: true,
            data: student
        });
    } catch (error) {
        console.error('获取学生失败:', error);
        res.status(500).json({
            success: false,
            message: '获取学生失败',
            error: error.message
        });
    }
});

// 创建学生
router.post('/', async (req, res) => {
    try {
        // 检查学号是否已存在
        const existingStudent = await Student.findByStudentId(req.body.student_id);
        if (existingStudent) {
            return res.status(400).json({
                success: false,
                message: '学号已存在'
            });
        }

        const studentData = {
            student_id: req.body.student_id,
            name: req.body.name,
            gender: req.body.gender,
            birth_date: req.body.birth_date,
            class_name: req.body.class_name,
            grade_level: req.body.grade_level,
            phone: req.body.phone,
            email: req.body.email,
            address: req.body.address,
            parent_name: req.body.parent_name,
            parent_phone: req.body.parent_phone,
            enrollment_date: req.body.enrollment_date,
            status: req.body.status || 'active'
        };

        const studentId = await Student.create(studentData);
        const student = await Student.findById(studentId);

        res.status(201).json({
            success: true,
            message: '学生创建成功',
            data: student
        });
    } catch (error) {
        console.error('创建学生失败:', error);
        res.status(500).json({
            success: false,
            message: '创建学生失败',
            error: error.message
        });
    }
});

// 更新学生
router.put('/:id', async (req, res) => {
    try {
        const studentData = {
            student_id: req.body.student_id,
            name: req.body.name,
            gender: req.body.gender,
            birth_date: req.body.birth_date,
            class_name: req.body.class_name,
            grade_level: req.body.grade_level,
            phone: req.body.phone,
            email: req.body.email,
            address: req.body.address,
            parent_name: req.body.parent_name,
            parent_phone: req.body.parent_phone,
            status: req.body.status
        };

        const result = await Student.update(req.params.id, studentData);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该学生或数据未变更'
            });
        }

        const student = await Student.findById(req.params.id);

        res.json({
            success: true,
            message: '学生信息更新成功',
            data: student
        });
    } catch (error) {
        console.error('更新学生失败:', error);
        res.status(500).json({
            success: false,
            message: '更新学生失败',
            error: error.message
        });
    }
});

// 删除学生
router.delete('/:id', async (req, res) => {
    try {
        await Student.delete(req.params.id);
        res.json({
            success: true,
            message: '学生删除成功'
        });
    } catch (error) {
        console.error('删除学生失败:', error);
        res.status(500).json({
            success: false,
            message: '删除学生失败',
            error: error.message
        });
    }
});

module.exports = router;









