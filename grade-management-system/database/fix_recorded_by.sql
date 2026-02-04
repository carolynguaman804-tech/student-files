-- 数据库修复脚本：确保 recorded_by 字段允许 NULL
-- 这个脚本用于修复成绩添加失败的问题

USE grade_management;

-- 检查并修改 grades 表的 recorded_by 字段，确保允许 NULL
ALTER TABLE grades MODIFY COLUMN recorded_by INT NULL COMMENT '录入人ID';

-- 验证修改
DESCRIBE grades;

-- 显示成功消息
SELECT '✓ 数据库修复完成：recorded_by 字段现在允许 NULL 值' AS message;
