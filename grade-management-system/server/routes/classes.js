const express = require('express');
const router = express.Router();
const Class = require('../models/Class');

// 获取班级列表
router.get('/', async (req, res) => {
    try {
        const options = {
            status: req.query.status,
            grade_level: req.query.grade_level
        };

        const classes = await Class.findAll(options);

        res.json({
            success: true,
            data: classes
        });
    } catch (error) {
        console.error('获取班级列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取班级列表失败',
            error: error.message
        });
    }
});

// 获取单个班级
router.get('/:id', async (req, res) => {
    try {
        const classData = await Class.findById(req.params.id);
        if (!classData) {
            return res.status(404).json({
                success: false,
                message: '班级不存在'
            });
        }
        res.json({
            success: true,
            data: classData
        });
    } catch (error) {
        console.error('获取班级失败:', error);
        res.status(500).json({
            success: false,
            message: '获取班级失败',
            error: error.message
        });
    }
});

// 创建班级
router.post('/', async (req, res) => {
    try {
        const classData = {
            class_name: req.body.class_name,
            grade_level: req.body.grade_level,
            teacher_id: req.body.teacher_id,
            academic_year: req.body.academic_year,
            description: req.body.description,
            status: req.body.status || 'active'
        };

        const classId = await Class.create(classData);
        const newClass = await Class.findById(classId);

        res.status(201).json({
            success: true,
            message: '班级创建成功',
            data: newClass
        });
    } catch (error) {
        console.error('创建班级失败:', error);
        res.status(500).json({
            success: false,
            message: '创建班级失败',
            error: error.message
        });
    }
});

// 更新班级
router.put('/:id', async (req, res) => {
    try {
        const classData = {
            class_name: req.body.class_name,
            grade_level: req.body.grade_level,
            teacher_id: req.body.teacher_id,
            academic_year: req.body.academic_year,
            description: req.body.description,
            status: req.body.status
        };

        const result = await Class.update(req.params.id, classData);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: '未找到该班级或数据未变更'
            });
        }

        const updatedClass = await Class.findById(req.params.id);

        res.json({
            success: true,
            message: '班级更新成功',
            data: updatedClass
        });
    } catch (error) {
        console.error('更新班级失败:', error);
        res.status(500).json({
            success: false,
            message: '更新班级失败',
            error: error.message
        });
    }
});

// 删除班级
router.delete('/:id', async (req, res) => {
    try {
        await Class.delete(req.params.id);
        res.json({
            success: true,
            message: '班级删除成功'
        });
    } catch (error) {
        console.error('删除班级失败:', error);
        res.status(500).json({
            success: false,
            message: '删除班级失败',
            error: error.message
        });
    }
});

module.exports = router;









