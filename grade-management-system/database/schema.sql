-- 学生成绩管理系统数据库初始化脚本

-- 创建数据库
CREATE DATABASE IF NOT EXISTS grade_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE grade_management;

-- 1. 用户表（教师/管理员）
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    role ENUM('admin', 'teacher') DEFAULT 'teacher',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. 学生表
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id VARCHAR(50) UNIQUE NOT NULL COMMENT '学号',
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    gender ENUM('male', 'female', 'other') COMMENT '性别',
    birth_date DATE COMMENT '出生日期',
    class_id INT COMMENT '班级ID',
    grade_level INT COMMENT '年级',
    phone VARCHAR(20) COMMENT '联系电话',
    email VARCHAR(100) COMMENT '邮箱',
    address TEXT COMMENT '地址',
    parent_name VARCHAR(50) COMMENT '家长姓名',
    parent_phone VARCHAR(20) COMMENT '家长电话',
    enrollment_date DATE COMMENT '入学日期',
    status ENUM('active', 'graduated', 'transferred', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_id (student_id),
    INDEX idx_name (name),
    INDEX idx_class_id (class_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. 班级表
CREATE TABLE IF NOT EXISTS classes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    class_name VARCHAR(50) NOT NULL COMMENT '班级名称',
    grade_level INT NOT NULL COMMENT '年级',
    teacher_id INT COMMENT '班主任ID',
    academic_year VARCHAR(20) COMMENT '学年',
    student_count INT DEFAULT 0 COMMENT '学生人数',
    description TEXT COMMENT '班级描述',
    status ENUM('active', 'archived') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_class_name (class_name),
    INDEX idx_grade_level (grade_level),
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. 科目表
CREATE TABLE IF NOT EXISTS subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    subject_code VARCHAR(20) UNIQUE NOT NULL COMMENT '科目代码',
    subject_name VARCHAR(50) NOT NULL COMMENT '科目名称',
    category VARCHAR(50) COMMENT '科目类别',
    full_score DECIMAL(5,2) DEFAULT 100.00 COMMENT '满分',
    pass_score DECIMAL(5,2) DEFAULT 60.00 COMMENT '及格分',
    credit DECIMAL(3,1) COMMENT '学分',
    description TEXT COMMENT '科目描述',
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_subject_code (subject_code),
    INDEX idx_subject_name (subject_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. 考试表
CREATE TABLE IF NOT EXISTS exams (
    id INT PRIMARY KEY AUTO_INCREMENT,
    exam_name VARCHAR(100) NOT NULL COMMENT '考试名称',
    exam_type ENUM('midterm', 'final', 'quiz', 'monthly', 'other') DEFAULT 'other' COMMENT '考试类型',
    academic_year VARCHAR(20) COMMENT '学年',
    semester ENUM('first', 'second') COMMENT '学期',
    exam_date DATE COMMENT '考试日期',
    grade_level INT COMMENT '年级',
    description TEXT COMMENT '考试描述',
    status ENUM('scheduled', 'ongoing', 'completed', 'cancelled') DEFAULT 'scheduled',
    created_by INT COMMENT '创建人ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_exam_name (exam_name),
    INDEX idx_exam_date (exam_date),
    INDEX idx_status (status),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. 成绩表（核心表）
CREATE TABLE IF NOT EXISTS grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL COMMENT '学生ID',
    subject_id INT NOT NULL COMMENT '科目ID',
    exam_id INT COMMENT '考试ID',
    score DECIMAL(5,2) NOT NULL COMMENT '分数',
    full_score DECIMAL(5,2) DEFAULT 100.00 COMMENT '满分',
    percentage DECIMAL(5,2) COMMENT '百分比',
    rank_in_class INT COMMENT '班级排名',
    rank_in_grade INT COMMENT '年级排名',
    grade_level VARCHAR(10) COMMENT '等级(A/B/C/D)',
    is_passed BOOLEAN DEFAULT FALSE COMMENT '是否及格',
    remarks TEXT COMMENT '备注',
    recorded_by INT COMMENT '录入人ID',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '录入时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_id (student_id),
    INDEX idx_subject_id (subject_id),
    INDEX idx_exam_id (exam_id),
    INDEX idx_score (score),
    INDEX idx_recorded_at (recorded_at),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE SET NULL,
    FOREIGN KEY (recorded_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_grade (student_id, subject_id, exam_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. 成绩统计表（用于快速查询）
CREATE TABLE IF NOT EXISTS grade_statistics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    exam_id INT,
    total_score DECIMAL(8,2) COMMENT '总分',
    average_score DECIMAL(5,2) COMMENT '平均分',
    rank_in_class INT COMMENT '班级排名',
    rank_in_grade INT COMMENT '年级排名',
    subject_count INT COMMENT '科目数量',
    passed_count INT COMMENT '及格科目数',
    failed_count INT COMMENT '不及格科目数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_student_id (student_id),
    INDEX idx_exam_id (exam_id),
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    UNIQUE KEY unique_stat (student_id, exam_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. 操作日志表
CREATE TABLE IF NOT EXISTS operation_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT COMMENT '操作用户ID',
    operation_type VARCHAR(50) COMMENT '操作类型',
    table_name VARCHAR(50) COMMENT '操作表名',
    record_id INT COMMENT '记录ID',
    operation_detail TEXT COMMENT '操作详情',
    ip_address VARCHAR(50) COMMENT 'IP地址',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_created_at (created_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入默认管理员账号（密码: admin123，需要在应用中加密）
INSERT INTO users (username, password, real_name, role) VALUES 
('admin', '$2a$10$XQjZhQjZhQjZhQjZhQjZhO', '系统管理员', 'admin');

-- 插入默认科目
INSERT INTO subjects (subject_code, subject_name, category, full_score, pass_score) VALUES 
('CHN', '语文', '主科', 150.00, 90.00),
('MATH', '数学', '主科', 150.00, 90.00),
('ENG', '英语', '主科', 150.00, 90.00),
('PHY', '物理', '理科', 100.00, 60.00),
('CHEM', '化学', '理科', 100.00, 60.00),
('BIO', '生物', '理科', 100.00, 60.00),
('HIST', '历史', '文科', 100.00, 60.00),
('GEO', '地理', '文科', 100.00, 60.00),
('POL', '政治', '文科', 100.00, 60.00);

-- 创建视图：学生成绩详情视图
CREATE OR REPLACE VIEW v_student_grades AS
SELECT 
    g.id,
    s.student_id,
    s.name AS student_name,
    c.class_name,
    sub.subject_name,
    e.exam_name,
    g.score,
    g.full_score,
    g.percentage,
    g.grade_level,
    g.is_passed,
    g.rank_in_class,
    g.rank_in_grade,
    g.recorded_at,
    u.real_name AS recorded_by_name
FROM grades g
LEFT JOIN students s ON g.student_id = s.id
LEFT JOIN classes c ON s.class_id = c.id
LEFT JOIN subjects sub ON g.subject_id = sub.id
LEFT JOIN exams e ON g.exam_id = e.id
LEFT JOIN users u ON g.recorded_by = u.id;

-- 创建视图：班级成绩统计视图
CREATE OR REPLACE VIEW v_class_statistics AS
SELECT 
    c.id AS class_id,
    c.class_name,
    c.grade_level,
    sub.subject_name,
    e.exam_name,
    COUNT(g.id) AS student_count,
    AVG(g.score) AS average_score,
    MAX(g.score) AS max_score,
    MIN(g.score) AS min_score,
    SUM(CASE WHEN g.is_passed = TRUE THEN 1 ELSE 0 END) AS passed_count,
    ROUND(SUM(CASE WHEN g.is_passed = TRUE THEN 1 ELSE 0 END) * 100.0 / COUNT(g.id), 2) AS pass_rate
FROM grades g
LEFT JOIN students s ON g.student_id = s.id
LEFT JOIN classes c ON s.class_id = c.id
LEFT JOIN subjects sub ON g.subject_id = sub.id
LEFT JOIN exams e ON g.exam_id = e.id
GROUP BY c.id, c.class_name, c.grade_level, sub.subject_name, e.exam_name;









