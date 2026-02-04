const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');

// 获取成绩列表
router.get('/', async (req, res) => {
    try {
        const options = {
            student_id: req.query.student_id,
            subject_id: req.query.subject_id,
            exam_id: req.query.exam_id,
            class_id: req.query.class_id,
            grade_level: req.query.grade_level,
            min_score: req.query.min_score,
            max_score: req.query.max_score,
            orderBy: req.query.orderBy,
            orderDir: req.query.orderDir,
            page: parseInt(req.query.page) || 1,
            limit: parseInt(req.query.limit) || 20
        };

        const grades = await Grade.findAll(options);
        const total = await Grade.count(options);

        res.json({
            success: true,
            data: grades,
            pagination: {
                page: options.page,
                limit: options.limit,
                total: total,
                totalPages: Math.ceil(total / options.limit)
            }
        });
    } catch (error) {
        console.error('获取成绩列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取成绩列表失败',
            error: error.message
        });
    }
});

// 获取单个成绩
router.get('/:id', async (req, res) => {
    try {
        const grade = await Grade.findById(req.params.id);
        if (!grade) {
            return res.status(404).json({
                success: false,
                message: '成绩不存在'
            });
        }
        res.json({
            success: true,
            data: grade
        });
    } catch (error) {
        console.error('获取成绩失败:', error);
        res.status(500).json({
            success: false,
            message: '获取成绩失败',
            error: error.message
        });
    }
});

// 创建成绩
router.post('/', async (req, res) => {
    try {
        // 验证必填字段
        if (!req.body.student_id || !req.body.subject_id || !req.body.exam_id || req.body.score === undefined) {
            console.error('缺少必填字段:', req.body);
            return res.status(400).json({
                success: false,
                message: '缺少必填字段：student_id, subject_id, exam_id, score'
            });
        }

        const gradeData = {
            student_id: req.body.student_id,
            subject_id: req.body.subject_id,
            exam_id: req.body.exam_id,
            score: req.body.score,
            full_score: req.body.full_score || 100,
            pass_score: req.body.pass_score || 60,
            remarks: req.body.remarks,
            recorded_by: req.body.recorded_by || null  // 允许为 null
        };

        console.log('创建成绩数据:', gradeData);  // 添加日志

        const gradeId = await Grade.create(gradeData);
        const grade = await Grade.findById(gradeId);

        console.log('成绩创建成功，ID:', gradeId);  // 添加成功日志

        res.status(201).json({
            success: true,
            message: '成绩录入成功',
            data: grade
        });
    } catch (error) {
        console.error('创建成绩失败:', error);
        console.error('错误堆栈:', error.stack);  // 添加详细错误日志
        res.status(500).json({
            success: false,
            message: '创建成绩失败',
            error: error.message
        });
    }
});

// 批量创建成绩
router.post('/batch', async (req, res) => {
    try {
        const gradesData = req.body.grades;
        if (!Array.isArray(gradesData) || gradesData.length === 0) {
            return res.status(400).json({
                success: false,
                message: '请提供有效的成绩数据数组'
            });
        }

        const gradeIds = await Grade.batchCreate(gradesData);

        res.status(201).json({
            success: true,
            message: `成功录入 ${gradeIds.length} 条成绩`,
            data: { count: gradeIds.length, ids: gradeIds }
        });
    } catch (error) {
        console.error('批量创建成绩失败:', error);
        res.status(500).json({
            success: false,
            message: '批量创建成绩失败',
            error: error.message
        });
    }
});

// 更新成绩
router.put('/:id', async (req, res) => {
    try {
        const gradeData = {
            score: req.body.score,
            full_score: req.body.full_score || 100,
            pass_score: req.body.pass_score || 60,
            remarks: req.body.remarks
        };

        const result = await Grade.update(req.params.id, gradeData);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该成绩或数据未变更'
            });
        }

        const grade = await Grade.findById(req.params.id);

        res.json({
            success: true,
            message: '成绩更新成功',
            data: grade
        });
    } catch (error) {
        console.error('更新成绩失败:', error);
        res.status(500).json({
            success: false,
            message: '更新成绩失败',
            error: error.message
        });
    }
});

// 删除成绩
router.delete('/:id', async (req, res) => {
    try {
        await Grade.delete(req.params.id);
        res.json({
            success: true,
            message: '成绩删除成功'
        });
    } catch (error) {
        console.error('删除成绩失败:', error);
        res.status(500).json({
            success: false,
            message: '删除成绩失败',
            error: error.message
        });
    }
});

// 获取学生某次考试的所有成绩
router.get('/student/:studentId/exam/:examId', async (req, res) => {
    try {
        const grades = await Grade.getStudentExamGrades(req.params.studentId, req.params.examId);
        const stats = await Grade.calculateStudentExamStats(req.params.studentId, req.params.examId);

        res.json({
            success: true,
            data: {
                grades: grades,
                statistics: stats
            }
        });
    } catch (error) {
        console.error('获取学生考试成绩失败:', error);
        res.status(500).json({
            success: false,
            message: '获取学生考试成绩失败',
            error: error.message
        });
    }
});

// 获取班级某科目的成绩统计
router.get('/class/:classId/subject/:subjectId/exam/:examId/stats', async (req, res) => {
    try {
        const stats = await Grade.getClassSubjectStats(
            req.params.classId,
            req.params.subjectId,
            req.params.examId
        );

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('获取班级成绩统计失败:', error);
        res.status(500).json({
            success: false,
            message: '获取班级成绩统计失败',
            error: error.message
        });
    }
});

// 计算排名
router.post('/exam/:examId/calculate-rankings', async (req, res) => {
    try {
        await Grade.calculateRankings(req.params.examId);
        res.json({
            success: true,
            message: '排名计算完成'
        });
    } catch (error) {
        console.error('计算排名失败:', error);
        res.status(500).json({
            success: false,
            message: '计算排名失败',
            error: error.message
        });
    }
});

module.exports = router;









