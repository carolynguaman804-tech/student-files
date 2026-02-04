const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');

// 获取科目列表
router.get('/', async (req, res) => {
    try {
        const options = {
            status: req.query.status,
            category: req.query.category
        };

        const subjects = await Subject.findAll(options);

        res.json({
            success: true,
            data: subjects
        });
    } catch (error) {
        console.error('获取科目列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取科目列表失败',
            error: error.message
        });
    }
});

// 获取单个科目
router.get('/:id', async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.status(404).json({
                success: false,
                message: '科目不存在'
            });
        }
        res.json({
            success: true,
            data: subject
        });
    } catch (error) {
        console.error('获取科目失败:', error);
        res.status(500).json({
            success: false,
            message: '获取科目失败',
            error: error.message
        });
    }
});

// 创建科目
router.post('/', async (req, res) => {
    try {
        // 检查科目代码是否已存在
        const existingSubject = await Subject.findByCode(req.body.subject_code);
        if (existingSubject) {
            return res.status(400).json({
                success: false,
                message: '科目代码已存在'
            });
        }

        const subjectData = {
            subject_code: req.body.subject_code,
            subject_name: req.body.subject_name,
            category: req.body.category,
            full_score: req.body.full_score || 100,
            pass_score: req.body.pass_score || 60,
            credit: req.body.credit,
            description: req.body.description,
            status: req.body.status || 'active'
        };

        const subjectId = await Subject.create(subjectData);
        const subject = await Subject.findById(subjectId);

        res.status(201).json({
            success: true,
            message: '科目创建成功',
            data: subject
        });
    } catch (error) {
        console.error('创建科目失败:', error);
        res.status(500).json({
            success: false,
            message: '创建科目失败',
            error: error.message
        });
    }
});

// 更新科目
router.put('/:id', async (req, res) => {
    try {
        const subjectData = {
            subject_code: req.body.subject_code,
            subject_name: req.body.subject_name,
            category: req.body.category,
            full_score: req.body.full_score,
            pass_score: req.body.pass_score,
            credit: req.body.credit,
            description: req.body.description,
            status: req.body.status
        };

        const result = await Subject.update(req.params.id, subjectData);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该科目或数据未变更'
            });
        }

        const subject = await Subject.findById(req.params.id);

        res.json({
            success: true,
            message: '科目更新成功',
            data: subject
        });
    } catch (error) {
        console.error('更新科目失败:', error);
        res.status(500).json({
            success: false,
            message: '更新科目失败',
            error: error.message
        });
    }
});

// 删除科目
router.delete('/:id', async (req, res) => {
    try {
        await Subject.delete(req.params.id);
        res.json({
            success: true,
            message: '科目删除成功'
        });
    } catch (error) {
        console.error('删除科目失败:', error);
        res.status(500).json({
            success: false,
            message: '删除科目失败',
            error: error.message
        });
    }
});

module.exports = router;









