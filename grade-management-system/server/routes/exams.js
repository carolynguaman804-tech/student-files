const express = require('express');
const router = express.Router();
const Exam = require('../models/Exam');

// 获取考试列表
router.get('/', async (req, res) => {
    try {
        const options = {
            status: req.query.status,
            exam_type: req.query.exam_type,
            grade_level: req.query.grade_level,
            academic_year: req.query.academic_year,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 20
        };

        const exams = await Exam.findAll(options);

        res.json({
            success: true,
            data: exams
        });
    } catch (error) {
        console.error('获取考试列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取考试列表失败',
            error: error.message
        });
    }
});

// 获取单个考试
router.get('/:id', async (req, res) => {
    try {
        const exam = await Exam.findById(req.params.id);
        if (!exam) {
            return res.status(404).json({
                success: false,
                message: '考试不存在'
            });
        }
        res.json({
            success: true,
            data: exam
        });
    } catch (error) {
        console.error('获取考试失败:', error);
        res.status(500).json({
            success: false,
            message: '获取考试失败',
            error: error.message
        });
    }
});

// 创建考试
router.post('/', async (req, res) => {
    try {
        const examData = {
            exam_name: req.body.exam_name,
            exam_type: req.body.exam_type,
            academic_year: req.body.academic_year,
            semester: req.body.semester,
            exam_date: req.body.exam_date,
            grade_level: req.body.grade_level,
            description: req.body.description,
            status: req.body.status || 'scheduled',
            created_by: req.body.created_by || 1 // 应该从认证中间件获取
        };

        const examId = await Exam.create(examData);
        const exam = await Exam.findById(examId);

        res.status(201).json({
            success: true,
            message: '考试创建成功',
            data: exam
        });
    } catch (error) {
        console.error('创建考试失败:', error);
        res.status(500).json({
            success: false,
            message: '创建考试失败',
            error: error.message
        });
    }
});

// 更新考试
router.put('/:id', async (req, res) => {
    try {
        const examData = {
            exam_name: req.body.exam_name,
            exam_type: req.body.exam_type,
            academic_year: req.body.academic_year,
            semester: req.body.semester,
            exam_date: req.body.exam_date,
            grade_level: req.body.grade_level,
            description: req.body.description,
            status: req.body.status
        };

        const result = await Exam.update(req.params.id, examData);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该考试或数据未变更'
            });
        }

        const exam = await Exam.findById(req.params.id);

        res.json({
            success: true,
            message: '考试更新成功',
            data: exam
        });
    } catch (error) {
        console.error('更新考试失败:', error);
        res.status(500).json({
            success: false,
            message: '更新考试失败',
            error: error.message
        });
    }
});

// 删除考试
router.delete('/:id', async (req, res) => {
    try {
        await Exam.delete(req.params.id);
        res.json({
            success: true,
            message: '考试删除成功'
        });
    } catch (error) {
        console.error('删除考试失败:', error);
        res.status(500).json({
            success: false,
            message: '删除考试失败',
            error: error.message
        });
    }
});

// 获取考试统计信息
router.get('/:id/stats', async (req, res) => {
    try {
        const stats = await Exam.getExamStats(req.params.id);
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('获取考试统计失败:', error);
        res.status(500).json({
            success: false,
            message: '获取考试统计失败',
            error: error.message
        });
    }
});

module.exports = router;









