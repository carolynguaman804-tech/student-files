const db = require('../config/database');

// 考试模型
class Exam {
    // 创建考试
    static async create(examData) {
        const sql = `
            INSERT INTO exams (exam_name, exam_type, academic_year, semester, 
                             exam_date, grade_level, description, status, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            examData.exam_name,
            examData.exam_type || null,
            examData.academic_year || null,
            examData.semester || null,
            examData.exam_date || null,
            examData.grade_level || null,
            examData.description || null,
            examData.status || 'scheduled',
            examData.created_by || null
        ];
        const result = await db.query(sql, params);
        return result.insertId;
    }

    // 获取所有考试
    static async findAll(options = {}) {
        let sql = `
            SELECT e.*, u.real_name as created_by_name
            FROM exams e
            LEFT JOIN users u ON e.created_by = u.id
            WHERE 1=1
        `;
        const params = [];

        if (options.status) {
            sql += ' AND e.status = ?';
            params.push(options.status);
        }
        if (options.exam_type) {
            sql += ' AND e.exam_type = ?';
            params.push(options.exam_type);
        }
        if (options.grade_level) {
            sql += ' AND e.grade_level = ?';
            params.push(options.grade_level);
        }
        if (options.academic_year) {
            sql += ' AND e.academic_year = ?';
            params.push(options.academic_year);
        }

        sql += ' ORDER BY e.exam_date DESC, e.created_at DESC';

        if (options.limit) {
            const offset = (options.page - 1) * options.limit || 0;
            sql += ' LIMIT ? OFFSET ?';
            params.push(parseInt(options.limit), parseInt(offset));
        }

        return await db.query(sql, params);
    }

    // 根据ID获取考试
    static async findById(id) {
        const sql = `
            SELECT e.*, u.real_name as created_by_name
            FROM exams e
            LEFT JOIN users u ON e.created_by = u.id
            WHERE e.id = ?
        `;
        const results = await db.query(sql, [id]);
        return results[0];
    }

    // 更新考试
    static async update(id, examData) {
        const sql = `
            UPDATE exams 
            SET exam_name = ?, exam_type = ?, academic_year = ?, semester = ?,
                exam_date = ?, grade_level = ?, description = ?, status = ?
            WHERE id = ?
        `;
        const params = [
            examData.exam_name,
            examData.exam_type || null,
            examData.academic_year || null,
            examData.semester || null,
            examData.exam_date || null,
            examData.grade_level || null,
            examData.description || null,
            examData.status || 'scheduled',
            id
        ];
        return await db.query(sql, params);
    }

    // 删除考试
    static async delete(id) {
        const sql = 'DELETE FROM exams WHERE id = ?';
        return await db.query(sql, [id]);
    }

    // 获取考试统计信息
    static async getExamStats(examId) {
        const sql = `
            SELECT 
                COUNT(DISTINCT g.student_id) as student_count,
                COUNT(DISTINCT g.subject_id) as subject_count,
                AVG(g.score) as average_score,
                MAX(g.score) as max_score,
                MIN(g.score) as min_score
            FROM grades g
            WHERE g.exam_id = ?
        `;
        const results = await db.query(sql, [examId]);
        return results[0];
    }
}

module.exports = Exam;









