const db = require('../config/database');

// 成绩模型
class Grade {
    // 创建成绩记录
    static async create(gradeData) {
        try {
            const sql = `
                INSERT INTO grades (student_id, subject_id, exam_id, score, full_score, 
                                  percentage, grade_level, is_passed, remarks, recorded_by)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // 计算百分比和等级
            const percentage = (gradeData.score / gradeData.full_score) * 100;
            const gradeLevel = this.calculateGradeLevel(percentage);
            const isPassed = gradeData.score >= (gradeData.pass_score || 60);

            const params = [
                gradeData.student_id,
                gradeData.subject_id,
                gradeData.exam_id,
                gradeData.score,
                gradeData.full_score || 100,
                percentage.toFixed(2),
                gradeLevel,
                isPassed,
                gradeData.remarks || null,
                gradeData.recorded_by || null  // 允许为 null
            ];

            console.log('执行SQL插入，参数:', params);  // 添加日志

            const result = await db.query(sql, params);
            console.log('数据库插入结果:', result);  // 添加日志
            return result.insertId;
        } catch (error) {
            console.error('Grade.create 错误:', error);
            console.error('错误详情:', error.sqlMessage || error.message);
            throw error;
        }
    }

    // 批量创建成绩
    static async batchCreate(gradesData) {
        return await db.transaction(async (connection) => {
            const results = [];
            for (const gradeData of gradesData) {
                const sql = `
                    INSERT INTO grades (student_id, subject_id, exam_id, score, full_score, 
                                      percentage, grade_level, is_passed, remarks, recorded_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `;

                const percentage = (gradeData.score / gradeData.full_score) * 100;
                const gradeLevel = this.calculateGradeLevel(percentage);
                const isPassed = gradeData.score >= (gradeData.pass_score || 60);

                const params = [
                    gradeData.student_id,
                    gradeData.subject_id,
                    gradeData.exam_id,
                    gradeData.score,
                    gradeData.full_score || 100,
                    percentage.toFixed(2),
                    gradeLevel,
                    isPassed,
                    gradeData.remarks,
                    gradeData.recorded_by
                ];

                const [result] = await connection.execute(sql, params);
                results.push(result.insertId);
            }
            return results;
        });
    }

    // 获取成绩列表（支持多条件查询）
    static async findAll(options = {}) {
        let sql = `
            SELECT g.*, 
                   s.student_id, s.name as student_name,
                   sub.subject_name, sub.full_score as subject_full_score,
                   e.exam_name, e.exam_type,
                   c.class_name,
                   u.real_name as recorded_by_name
            FROM grades g
            LEFT JOIN students s ON g.student_id = s.id
            LEFT JOIN subjects sub ON g.subject_id = sub.id
            LEFT JOIN exams e ON g.exam_id = e.id
            LEFT JOIN classes c ON s.class_id = c.id
            LEFT JOIN users u ON g.recorded_by = u.id
            WHERE 1=1
        `;
        const params = [];

        // 筛选条件
        if (options.student_id) {
            sql += ' AND g.student_id = ?';
            params.push(options.student_id);
        }
        if (options.subject_id) {
            sql += ' AND g.subject_id = ?';
            params.push(options.subject_id);
        }
        if (options.exam_id) {
            sql += ' AND g.exam_id = ?';
            params.push(options.exam_id);
        }
        if (options.class_id) {
            sql += ' AND s.class_id = ?';
            params.push(options.class_id);
        }
        if (options.grade_level) {
            sql += ' AND g.grade_level = ?';
            params.push(options.grade_level);
        }
        if (options.min_score) {
            sql += ' AND g.score >= ?';
            params.push(options.min_score);
        }
        if (options.max_score) {
            sql += ' AND g.score <= ?';
            params.push(options.max_score);
        }

        // 排序
        const orderBy = options.orderBy || 'g.recorded_at';
        const orderDir = options.orderDir || 'DESC';
        sql += ` ORDER BY ${orderBy} ${orderDir}`;

        // 分页
        if (options.limit) {
            const offset = (options.page - 1) * options.limit || 0;
            sql += ' LIMIT ? OFFSET ?';
            params.push(parseInt(options.limit), parseInt(offset));
        }

        return await db.query(sql, params);
    }

    // 根据ID获取成绩
    static async findById(id) {
        const sql = `
            SELECT g.*, 
                   s.student_id, s.name as student_name,
                   sub.subject_name,
                   e.exam_name,
                   u.real_name as recorded_by_name
            FROM grades g
            LEFT JOIN students s ON g.student_id = s.id
            LEFT JOIN subjects sub ON g.subject_id = sub.id
            LEFT JOIN exams e ON g.exam_id = e.id
            LEFT JOIN users u ON g.recorded_by = u.id
            WHERE g.id = ?
        `;
        const results = await db.query(sql, [id]);
        return results[0];
    }

    // 更新成绩
    static async update(id, gradeData) {
        const percentage = (gradeData.score / gradeData.full_score) * 100;
        const gradeLevel = this.calculateGradeLevel(percentage);
        const isPassed = gradeData.score >= (gradeData.pass_score || 60);

        const sql = `
            UPDATE grades 
            SET score = ?, full_score = ?, percentage = ?, 
                grade_level = ?, is_passed = ?, remarks = ?
            WHERE id = ?
        `;
        const params = [
            gradeData.score,
            gradeData.full_score || 100,
            percentage.toFixed(2),
            gradeLevel,
            isPassed,
            gradeData.remarks,
            id
        ];
        return await db.query(sql, params);
    }

    // 删除成绩
    static async delete(id) {
        const sql = 'DELETE FROM grades WHERE id = ?';
        return await db.query(sql, [id]);
    }

    // 获取学生某次考试的所有成绩
    static async getStudentExamGrades(studentId, examId) {
        const sql = `
            SELECT g.*, sub.subject_name, sub.full_score as subject_full_score
            FROM grades g
            LEFT JOIN subjects sub ON g.subject_id = sub.id
            WHERE g.student_id = ? AND g.exam_id = ?
            ORDER BY sub.subject_name
        `;
        return await db.query(sql, [studentId, examId]);
    }

    // 计算学生某次考试的统计信息
    static async calculateStudentExamStats(studentId, examId) {
        const sql = `
            SELECT 
                COUNT(*) as subject_count,
                SUM(score) as total_score,
                AVG(score) as average_score,
                MAX(score) as max_score,
                MIN(score) as min_score,
                SUM(CASE WHEN is_passed = TRUE THEN 1 ELSE 0 END) as passed_count
            FROM grades
            WHERE student_id = ? AND exam_id = ?
        `;
        const results = await db.query(sql, [studentId, examId]);
        return results[0];
    }

    // 获取班级某科目的成绩统计
    static async getClassSubjectStats(classId, subjectId, examId) {
        const sql = `
            SELECT 
                COUNT(*) as student_count,
                AVG(g.score) as average_score,
                MAX(g.score) as max_score,
                MIN(g.score) as min_score,
                SUM(CASE WHEN g.is_passed = TRUE THEN 1 ELSE 0 END) as passed_count,
                ROUND(SUM(CASE WHEN g.is_passed = TRUE THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as pass_rate
            FROM grades g
            LEFT JOIN students s ON g.student_id = s.id
            WHERE s.class_id = ? AND g.subject_id = ? AND g.exam_id = ?
        `;
        const results = await db.query(sql, [classId, subjectId, examId]);
        return results[0];
    }

    // 计算排名
    static async calculateRankings(examId) {
        // 计算班级排名
        const classRankSql = `
            UPDATE grades g
            JOIN (
                SELECT g2.id, 
                       @rank := IF(@class = s.class_id AND @subject = g2.subject_id, @rank + 1, 1) as rank,
                       @class := s.class_id,
                       @subject := g2.subject_id
                FROM grades g2
                JOIN students s ON g2.student_id = s.id
                CROSS JOIN (SELECT @rank := 0, @class := NULL, @subject := NULL) r
                WHERE g2.exam_id = ?
                ORDER BY s.class_id, g2.subject_id, g2.score DESC
            ) ranked ON g.id = ranked.id
            SET g.rank_in_class = ranked.rank
            WHERE g.exam_id = ?
        `;

        // 计算年级排名
        const gradeRankSql = `
            UPDATE grades g
            JOIN (
                SELECT g2.id,
                       @rank := IF(@subject = g2.subject_id, @rank + 1, 1) as rank,
                       @subject := g2.subject_id
                FROM grades g2
                CROSS JOIN (SELECT @rank := 0, @subject := NULL) r
                WHERE g2.exam_id = ?
                ORDER BY g2.subject_id, g2.score DESC
            ) ranked ON g.id = ranked.id
            SET g.rank_in_grade = ranked.rank
            WHERE g.exam_id = ?
        `;

        await db.query(classRankSql, [examId, examId]);
        await db.query(gradeRankSql, [examId, examId]);
    }

    // 计算等级
    static calculateGradeLevel(percentage) {
        if (percentage >= 90) return 'A';
        if (percentage >= 80) return 'B';
        if (percentage >= 70) return 'C';
        if (percentage >= 60) return 'D';
        return 'F';
    }

    // 获取成绩总数
    static async count(options = {}) {
        let sql = 'SELECT COUNT(*) as total FROM grades WHERE 1=1';
        const params = [];

        if (options.student_id) {
            sql += ' AND student_id = ?';
            params.push(options.student_id);
        }
        if (options.exam_id) {
            sql += ' AND exam_id = ?';
            params.push(options.exam_id);
        }

        const results = await db.query(sql, params);
        return results[0].total;
    }
}

module.exports = Grade;









