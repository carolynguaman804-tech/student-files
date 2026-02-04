const db = require('../config/database');

// 班级模型
class Class {
    // 创建班级
    static async create(classData) {
        const sql = `
            INSERT INTO classes (class_name, grade_level, teacher_id, academic_year, 
                               description, status)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const params = [
            classData.class_name,
            classData.grade_level || null,
            classData.teacher_id || null,
            classData.academic_year || null,
            classData.description || null,
            classData.status || 'active'
        ];
        const result = await db.query(sql, params);
        return result.insertId;
    }

    // 获取所有班级
    static async findAll(options = {}) {
        let sql = `
            SELECT c.*, u.real_name as teacher_name
            FROM classes c
            LEFT JOIN users u ON c.teacher_id = u.id
            WHERE 1=1
        `;
        const params = [];

        if (options.status) {
            sql += ' AND c.status = ?';
            params.push(options.status);
        }
        if (options.grade_level) {
            sql += ' AND c.grade_level = ?';
            params.push(options.grade_level);
        }

        sql += ' ORDER BY c.grade_level, c.class_name';

        return await db.query(sql, params);
    }

    // 根据ID获取班级
    static async findById(id) {
        const sql = `
            SELECT c.*, u.real_name as teacher_name
            FROM classes c
            LEFT JOIN users u ON c.teacher_id = u.id
            WHERE c.id = ?
        `;
        const results = await db.query(sql, [id]);
        return results[0];
    }

    // 更新班级
    static async update(id, classData) {
        const sql = `
            UPDATE classes 
            SET class_name = ?, grade_level = ?, teacher_id = ?, 
                academic_year = ?, description = ?, status = ?
            WHERE id = ?
        `;
        const params = [
            classData.class_name,
            classData.grade_level || null,
            classData.teacher_id || null,
            classData.academic_year || null,
            classData.description || null,
            classData.status || 'active',
            id
        ];
        return await db.query(sql, params);
    }

    // 删除班级
    static async delete(id) {
        const sql = 'DELETE FROM classes WHERE id = ?';
        return await db.query(sql, [id]);
    }

    // 更新班级学生人数
    static async updateStudentCount(classId) {
        const sql = `
            UPDATE classes 
            SET student_count = (
                SELECT COUNT(*) FROM students WHERE class_id = ? AND status = 'active'
            )
            WHERE id = ?
        `;
        return await db.query(sql, [classId, classId]);
    }
}

module.exports = Class;









