const db = require('../config/database');

// 科目模型
class Subject {
    // 创建科目
    static async create(subjectData) {
        const sql = `
            INSERT INTO subjects (subject_code, subject_name, category, full_score, 
                                pass_score, credit, description, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            subjectData.subject_code,
            subjectData.subject_name,
            subjectData.category || null,
            subjectData.full_score || 100,
            subjectData.pass_score || 60,
            subjectData.credit || null,
            subjectData.description || null,
            subjectData.status || 'active'
        ];
        const result = await db.query(sql, params);
        return result.insertId;
    }

    // 获取所有科目
    static async findAll(options = {}) {
        let sql = 'SELECT * FROM subjects WHERE 1=1';
        const params = [];

        if (options.status) {
            sql += ' AND status = ?';
            params.push(options.status);
        }
        if (options.category) {
            sql += ' AND category = ?';
            params.push(options.category);
        }

        sql += ' ORDER BY subject_code';

        return await db.query(sql, params);
    }

    // 根据ID获取科目
    static async findById(id) {
        const sql = 'SELECT * FROM subjects WHERE id = ?';
        const results = await db.query(sql, [id]);
        return results[0];
    }

    // 根据科目代码获取科目
    static async findByCode(code) {
        const sql = 'SELECT * FROM subjects WHERE subject_code = ?';
        const results = await db.query(sql, [code]);
        return results[0];
    }

    // 更新科目
    static async update(id, subjectData) {
        const sql = `
            UPDATE subjects 
            SET subject_code = ?, subject_name = ?, category = ?, full_score = ?, 
                pass_score = ?, credit = ?, description = ?, status = ?
            WHERE id = ?
        `;
        const params = [
            subjectData.subject_code,
            subjectData.subject_name,
            subjectData.category || null,
            subjectData.full_score || 100,
            subjectData.pass_score || 60,
            subjectData.credit || null,
            subjectData.description || null,
            subjectData.status || 'active',
            id
        ];
        return await db.query(sql, params);
    }

    // 删除科目
    static async delete(id) {
        const sql = 'DELETE FROM subjects WHERE id = ?';
        return await db.query(sql, [id]);
    }
}

module.exports = Subject;









