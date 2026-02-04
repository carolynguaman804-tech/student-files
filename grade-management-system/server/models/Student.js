const db = require('../config/database');

// 学生模型
class Student {
    // 创建学生
    static async create(studentData) {
        const sql = `
            INSERT INTO students (student_id, name, gender, birth_date, class_name, 
                                grade_level, phone, email, address, parent_name, 
                                parent_phone, enrollment_date, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            studentData.student_id,
            studentData.name,
            studentData.gender || null,
            studentData.birth_date || null,
            studentData.class_name || null,
            studentData.grade_level || null,
            studentData.phone || null,
            studentData.email || null,
            studentData.address || null,
            studentData.parent_name || null,
            studentData.parent_phone || null,
            studentData.enrollment_date || null,
            studentData.status || 'active'
        ];
        const result = await db.query(sql, params);
        return result.insertId;
    }

    // 获取所有学生（支持分页和筛选）
    static async findAll(options = {}) {
        // 如果学生表中有 class_name 字段，直接查询
        // 如果没有，则从 classes 表关联查询
        let sql = 'SELECT s.* FROM students s WHERE 1=1';
        const params = [];

        // 筛选条件
        if (options.student_id) {
            sql += ' AND s.student_id LIKE ?';
            params.push(`%${options.student_id}%`);
        }
        if (options.name) {
            sql += ' AND s.name LIKE ?';
            params.push(`%${options.name}%`);
        }
        if (options.class_name) {
            sql += ' AND s.class_name LIKE ?';
            params.push(`%${options.class_name}%`);
        }
        if (options.status) {
            sql += ' AND s.status = ?';
            params.push(options.status);
        }

        // 排序
        sql += ' ORDER BY s.created_at DESC';

        // 分页
        if (options.limit) {
            const offset = (options.page - 1) * options.limit || 0;
            sql += ' LIMIT ? OFFSET ?';
            params.push(parseInt(options.limit), parseInt(offset));
        }

        return await db.query(sql, params);
    }

    // 根据ID获取学生
    static async findById(id) {
        const sql = `
            SELECT s.* 
            FROM students s 
            WHERE s.id = ?
        `;
        const results = await db.query(sql, [id]);
        return results[0];
    }

    // 根据学号获取学生
    static async findByStudentId(studentId) {
        const sql = 'SELECT * FROM students WHERE student_id = ?';
        const results = await db.query(sql, [studentId]);
        return results[0];
    }

    // 更新学生信息
    static async update(id, studentData) {
        const sql = `
            UPDATE students 
            SET student_id = ?, name = ?, gender = ?, birth_date = ?, class_name = ?, 
                grade_level = ?, phone = ?, email = ?, address = ?, 
                parent_name = ?, parent_phone = ?, status = ?
            WHERE id = ?
        `;
        const params = [
            studentData.student_id,
            studentData.name,
            studentData.gender || null,
            studentData.birth_date || null,
            studentData.class_name || null,
            studentData.grade_level || null,
            studentData.phone || null,
            studentData.email || null,
            studentData.address || null,
            studentData.parent_name || null,
            studentData.parent_phone || null,
            studentData.status || 'active',
            id
        ];
        return await db.query(sql, params);
    }

    // 删除学生
    static async delete(id) {
        const sql = 'DELETE FROM students WHERE id = ?';
        return await db.query(sql, [id]);
    }

    // 获取学生总数
    static async count(options = {}) {
        let sql = 'SELECT COUNT(*) as total FROM students WHERE 1=1';
        const params = [];

        if (options.status) {
            sql += ' AND status = ?';
            params.push(options.status);
        }

        const results = await db.query(sql, params);
        return results[0].total;
    }
}

module.exports = Student;





