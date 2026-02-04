// 全局状态
let currentPage = 'dashboard';
let currentGradePage = 1;
let currentStudentPage = 1;

// 初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    initNavigation();
    await checkServerConnection();
    await loadDashboard();
    await loadInitialData();
});

// 检查服务器连接
async function checkServerConnection() {
    try {
        await API.healthCheck();
        showNotification('服务器连接成功', 'success');
    } catch (error) {
        showNotification('无法连接到服务器，请确保后端服务已启动', 'error');
    }
}

// 初始化导航
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            switchPage(page);
        });
    });
}

// 切换页面
function switchPage(page) {
    // 更新导航状态
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');

    // 更新页面显示
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    document.getElementById(`${page}-page`).classList.add('active');

    currentPage = page;

    // 加载页面数据
    loadPageData(page);
}

// 加载页面数据
async function loadPageData(page) {
    switch (page) {
        case 'dashboard':
            await loadDashboard();
            break;
        case 'grades':
            await loadGradesPage();
            break;
        case 'students':
            await loadStudents();
            break;
        case 'exams':
            await loadExams();
            break;
        case 'subjects':
            await loadSubjects();
            break;
        case 'classes':
            await loadClasses();
            break;
    }
}

// 加载初始数据
async function loadInitialData() {
    // 1. 加载学生列表
    try {
        const studentsRes = await API.getStudents({ limit: 1000 });
        const studentSelect = document.getElementById('gradeStudentId');
        if (studentSelect) {
            studentSelect.innerHTML = '<option value="">选择学生</option>';
            studentsRes.data.forEach(student => {
                studentSelect.innerHTML += `<option value="${student.id}">${student.name} (${student.student_id})</option>`;
            });
        }
    } catch (error) {
        console.error('加载学生下拉数据失败:', error);
    }

    // 2. 加载科目列表
    try {
        const subjectsRes = await API.getSubjects({ status: 'active' });
        const subjectSelect = document.getElementById('gradeSubjectId');
        const filterSubject = document.getElementById('filterSubject');

        if (subjectSelect) subjectSelect.innerHTML = '<option value="">选择科目</option>';
        if (filterSubject) filterSubject.innerHTML = '<option value="">全部科目</option>';

        subjectsRes.data.forEach(subject => {
            if (subjectSelect) subjectSelect.innerHTML += `<option value="${subject.id}">${subject.subject_name}</option>`;
            if (filterSubject) filterSubject.innerHTML += `<option value="${subject.id}">${subject.subject_name}</option>`;
        });
    } catch (error) {
        console.error('加载科目下拉数据失败:', error);
    }

    // 3. 加载考试列表
    try {
        const examsRes = await API.getExams();
        const examSelect = document.getElementById('gradeExamId');
        const filterExam = document.getElementById('filterExam');

        if (examSelect) examSelect.innerHTML = '<option value="">选择考试</option>';
        if (filterExam) filterExam.innerHTML = '<option value="">全部考试</option>';

        examsRes.data.forEach(exam => {
            if (examSelect) examSelect.innerHTML += `<option value="${exam.id}">${exam.exam_name}</option>`;
            if (filterExam) filterExam.innerHTML += `<option value="${exam.id}">${exam.exam_name}</option>`;
        });
    } catch (error) {
        console.error('加载考试下拉数据失败:', error);
    }
}

// ========== 仪表盘 ==========
async function loadDashboard() {
    try {
        // 加载统计数据
        const [studentsRes, gradesRes, examsRes, subjectsRes] = await Promise.all([
            API.getStudents({ limit: 1 }),
            API.getGrades({ limit: 1 }),
            API.getExams(),
            API.getSubjects()
        ]);

        document.getElementById('totalStudents').textContent = studentsRes.pagination?.total || 0;
        document.getElementById('totalGrades').textContent = gradesRes.pagination?.total || 0;
        document.getElementById('totalExams').textContent = examsRes.data?.length || 0;
        document.getElementById('totalSubjects').textContent = subjectsRes.data?.length || 0;

        // 加载最近成绩
        const recentGrades = await API.getGrades({ limit: 10 });
        displayRecentGrades(recentGrades.data);
    } catch (error) {
        console.error('加载仪表盘数据失败:', error);
    }
}

function displayRecentGrades(grades) {
    const tbody = document.getElementById('recentGradesTable');

    if (!grades || grades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">暂无数据</td></tr>';
        return;
    }

    tbody.innerHTML = grades.map(grade => `
        <tr>
            <td>${grade.student_name || '-'}</td>
            <td>${grade.subject_name || '-'}</td>
            <td>${grade.exam_name || '-'}</td>
            <td><strong>${grade.score}</strong></td>
            <td><span class="badge grade-badge grade-${grade.grade_level}">${grade.grade_level}</span></td>
            <td>${new Date(grade.recorded_at).toLocaleString('zh-CN')}</td>
        </tr>
    `).join('');
}

// ========== 成绩管理 ==========
async function loadGradesPage() {
    await loadGrades();
}

async function loadGrades() {
    try {
        const examId = document.getElementById('filterExam').value;
        const subjectId = document.getElementById('filterSubject').value;

        const params = {
            page: currentGradePage,
            limit: 20
        };

        if (examId) params.exam_id = examId;
        if (subjectId) params.subject_id = subjectId;

        const response = await API.getGrades(params);
        displayGrades(response.data);
        displayPagination('gradesPagination', response.pagination, loadGrades);
    } catch (error) {
        console.error('加载成绩失败:', error);
        showNotification('加载成绩失败', 'error');
    }
}

function displayGrades(grades) {
    const tbody = document.getElementById('gradesTable');

    if (!grades || grades.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">暂无数据</td></tr>';
        return;
    }

    tbody.innerHTML = grades.map(grade => `
        <tr>
            <td>${grade.student_name || '-'}</td>
            <td>${grade.subject_name || '-'}</td>
            <td>${grade.exam_name || '-'}</td>
            <td><strong>${grade.score}</strong>/${grade.full_score}</td>
            <td><span class="badge grade-badge grade-${grade.grade_level}">${grade.grade_level}</span></td>
            <td>${grade.rank_in_class || '-'}</td>
            <td>
                <button class="btn btn-danger btn-sm" onclick="deleteGrade(${grade.id})">删除</button>
            </td>
        </tr>
    `).join('');
}

// 成绩表单提交
document.getElementById('gradeForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        student_id: parseInt(document.getElementById('gradeStudentId').value),
        subject_id: parseInt(document.getElementById('gradeSubjectId').value),
        exam_id: parseInt(document.getElementById('gradeExamId').value),
        score: parseFloat(document.getElementById('gradeScore').value),
        full_score: parseFloat(document.getElementById('gradeFullScore').value),
        remarks: document.getElementById('gradeRemarks').value
    };

    // 前端验证
    if (!formData.student_id || !formData.subject_id || !formData.exam_id) {
        showNotification('请选择学生、考试和科目', 'error');
        return;
    }

    if (isNaN(formData.score)) {
        showNotification('请输入有效的分数', 'error');
        return;
    }

    if (formData.score < 0 || formData.score > formData.full_score) {
        showNotification(`分数必须在 0 到 ${formData.full_score} 之间`, 'error');
        return;
    }

    console.log('提交成绩数据:', formData);  // 添加日志

    try {
        const response = await API.createGrade(formData);
        console.log('成绩创建响应:', response);  // 添加日志
        showNotification('成绩录入成功', 'success');
        clearGradeForm();
        await loadGrades();
        await loadDashboard();
    } catch (error) {
        console.error('成绩录入错误:', error);  // 添加详细日志
        showNotification('成绩录入失败: ' + error.message, 'error');
    }
});

function clearGradeForm() {
    document.getElementById('gradeForm').reset();
}

async function deleteGrade(id) {
    if (!confirm('确定要删除这条成绩记录吗？')) return;

    try {
        await API.deleteGrade(id);
        showNotification('成绩删除成功', 'success');
        await loadGrades();
        await loadDashboard();
    } catch (error) {
        showNotification('删除失败: ' + error.message, 'error');
    }
}

// ========== 学生管理 ==========
async function loadStudents() {
    try {
        const params = {
            page: currentStudentPage,
            limit: 20
        };

        const response = await API.getStudents(params);
        displayStudents(response.data);
        displayPagination('studentsPagination', response.pagination, loadStudents);
    } catch (error) {
        console.error('加载学生失败:', error);
        showNotification('加载学生失败', 'error');
    }
}

function displayStudents(students) {
    const tbody = document.getElementById('studentsTable');

    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">暂无数据</td></tr>';
        return;
    }

    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.student_id}</td>
            <td><strong>${student.name}</strong></td>
            <td>${getGenderText(student.gender)}</td>
            <td>
                ${student.class_name
            ? `<span class="badge badge-info">${student.class_name}</span>`
            : '<span style="color: #999;">未分配</span>'}
            </td>
            <td>${student.grade_level ? student.grade_level + '年级' : '-'}</td>
            <td>${student.phone || '-'}</td>
            <td><span class="badge badge-${getStatusColor(student.status)}">${getStatusText(student.status)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editStudent(${student.id})">编辑</button>
                <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">删除</button>
            </td>
        </tr>
    `).join('');
}

function showStudentModal(id = null) {
    const modal = document.getElementById('studentModal');
    const title = document.getElementById('studentModalTitle');

    if (id) {
        // 编辑模式
        title.textContent = '编辑学生';
        loadStudentData(id);
    } else {
        // 添加模式
        title.textContent = '添加学生';
        document.getElementById('studentForm').reset();
        document.getElementById('studentEditId').value = '';
    }

    modal.classList.add('show');
}

function closeStudentModal() {
    document.getElementById('studentModal').classList.remove('show');
}

// 安全获取值，将 undefined/null/"undefined" 转换为空字符串
function safeValue(value, defaultValue = '') {
    if (value === null || value === undefined || value === 'undefined' || value === 'null') {
        return defaultValue;
    }
    return value;
}

async function loadStudentData(id) {
    try {
        const response = await API.getStudent(id);
        const student = response.data;
        document.getElementById('studentEditId').value = student.id;
        document.getElementById('studentFormId').value = safeValue(student.student_id);
        document.getElementById('studentFormName').value = safeValue(student.name);
        document.getElementById('studentFormGender').value = safeValue(student.gender);
        document.getElementById('studentFormBirthDate').value = safeValue(student.birth_date);
        document.getElementById('studentFormClassName').value = safeValue(student.class_name);
        document.getElementById('studentFormGradeLevel').value = safeValue(student.grade_level);
        document.getElementById('studentFormPhone').value = safeValue(student.phone);
        document.getElementById('studentFormEmail').value = safeValue(student.email);
        document.getElementById('studentFormParentName').value = safeValue(student.parent_name);
        document.getElementById('studentFormParentPhone').value = safeValue(student.parent_phone);
        document.getElementById('studentFormAddress').value = safeValue(student.address);
        document.getElementById('studentFormStatus').value = safeValue(student.status, 'active');
    } catch (error) {
        showNotification('加载学生数据失败: ' + error.message, 'error');
    }
}

async function saveStudent() {
    const editId = document.getElementById('studentEditId').value;
    const studentData = {
        student_id: document.getElementById('studentFormId').value.trim(),
        name: document.getElementById('studentFormName').value.trim(),
        gender: document.getElementById('studentFormGender').value,
        birth_date: document.getElementById('studentFormBirthDate').value,
        class_name: document.getElementById('studentFormClassName').value.trim(),
        grade_level: parseInt(document.getElementById('studentFormGradeLevel').value) || null,
        phone: document.getElementById('studentFormPhone').value.trim(),
        email: document.getElementById('studentFormEmail').value.trim(),
        parent_name: document.getElementById('studentFormParentName').value.trim(),
        parent_phone: document.getElementById('studentFormParentPhone').value.trim(),
        address: document.getElementById('studentFormAddress').value.trim(),
        status: document.getElementById('studentFormStatus').value
    };

    if (!studentData.student_id || !studentData.name) {
        showNotification('请填写必填项', 'error');
        return;
    }

    try {
        if (editId) {
            // 更新
            await API.updateStudent(editId, studentData);
            showNotification('学生信息更新成功', 'success');
        } else {
            // 创建
            await API.createStudent(studentData);
            showNotification('学生添加成功', 'success');
        }
        closeStudentModal();
        await loadStudents();
        await loadDashboard();
    } catch (error) {
        showNotification('保存失败: ' + error.message, 'error');
    }
}

function editStudent(id) {
    showStudentModal(id);
}

// 搜索学生
let searchTimeout;
async function searchStudents() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        const name = document.getElementById('searchStudentName').value.trim();
        const studentId = document.getElementById('searchStudentId').value.trim();
        const classFilter = document.getElementById('filterClass').value;
        const statusFilter = document.getElementById('filterStatus').value;

        const params = {
            page: 1,
            limit: 20
        };

        if (name) params.name = name;
        if (studentId) params.student_id = studentId;
        if (statusFilter) params.status = statusFilter;

        try {
            const response = await API.getStudents(params);
            displayStudents(response.data);
            displayPagination('studentsPagination', response.pagination, loadStudents);
        } catch (error) {
            showNotification('搜索失败', 'error');
        }
    }, 300);
}

function clearSearch() {
    document.getElementById('searchStudentName').value = '';
    document.getElementById('searchStudentId').value = '';
    document.getElementById('filterClass').value = '';
    document.getElementById('filterStatus').value = '';
    loadStudents();
}

async function deleteStudent(id) {
    if (!confirm('确定要删除这个学生吗？这将同时删除该学生的所有成绩记录！')) return;

    try {
        await API.deleteStudent(id);
        showNotification('学生删除成功', 'success');
        await loadStudents();
        await loadDashboard();
    } catch (error) {
        showNotification('删除失败: ' + error.message, 'error');
    }
}

// ========== 考试管理 ==========
async function loadExams() {
    try {
        const response = await API.getExams();
        displayExams(response.data);
    } catch (error) {
        console.error('加载考试失败:', error);
        showNotification('加载考试失败', 'error');
    }
}

function displayExams(exams) {
    const tbody = document.getElementById('examsTable');

    if (!exams || exams.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="no-data">暂无数据</td></tr>';
        return;
    }

    tbody.innerHTML = exams.map(exam => `
        <tr>
            <td>${exam.exam_name}</td>
            <td>${getExamTypeText(exam.exam_type)}</td>
            <td>${exam.academic_year || '-'}</td>
            <td>${getSemesterText(exam.semester)}</td>
            <td>${exam.exam_date || '-'}</td>
            <td>${exam.grade_level || '-'}</td>
            <td><span class="badge badge-${getExamStatusColor(exam.status)}">${getExamStatusText(exam.status)}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editExam(${exam.id})">编辑</button>
                <button class="btn btn-danger btn-sm" onclick="deleteExam(${exam.id})">删除</button>
            </td>
        </tr>
    `).join('');
}

// ========== 考试管理模态框 ==========
function showExamModal(id = null) {
    const modal = document.getElementById('examModal');
    const title = document.getElementById('examModalTitle');

    if (id) {
        title.textContent = '编辑考试';
        loadExamData(id);
    } else {
        title.textContent = '添加考试';
        document.getElementById('examForm').reset();
        document.getElementById('examEditId').value = '';
    }
    modal.classList.add('show');
}

function closeExamModal() {
    document.getElementById('examModal').classList.remove('show');
}

async function loadExamData(id) {
    try {
        const response = await API.getExam(id);
        const exam = response.data;
        document.getElementById('examEditId').value = exam.id;
        document.getElementById('examFormName').value = safeValue(exam.exam_name);
        document.getElementById('examFormType').value = safeValue(exam.exam_type);
        document.getElementById('examFormDate').value = safeValue(exam.exam_date);
        document.getElementById('examFormYear').value = safeValue(exam.academic_year);
        document.getElementById('examFormSemester').value = safeValue(exam.semester);
        document.getElementById('examFormGradeLevel').value = safeValue(exam.grade_level);
        document.getElementById('examFormDescription').value = safeValue(exam.description);
    } catch (error) {
        showNotification('加载考试数据失败: ' + error.message, 'error');
    }
}

async function saveExam() {
    const editId = document.getElementById('examEditId').value;
    const examData = {
        exam_name: document.getElementById('examFormName').value.trim(),
        exam_type: document.getElementById('examFormType').value,
        exam_date: document.getElementById('examFormDate').value,
        academic_year: document.getElementById('examFormYear').value.trim(),
        semester: document.getElementById('examFormSemester').value,
        grade_level: parseInt(document.getElementById('examFormGradeLevel').value) || null,
        description: document.getElementById('examFormDescription').value.trim(),
        status: 'scheduled'
    };

    if (!examData.exam_name || !examData.exam_type) {
        showNotification('请填写必填项', 'error');
        return;
    }

    try {
        if (editId) {
            await API.updateExam(editId, examData);
            showNotification('考试更新成功', 'success');
        } else {
            await API.createExam(examData);
            showNotification('考试创建成功', 'success');
        }
        closeExamModal();
        await loadExams();
        await loadInitialData();
    } catch (error) {
        showNotification('保存失败: ' + error.message, 'error');
    }
}

function editExam(id) {
    showExamModal(id);
}

async function deleteExam(id) {
    if (!confirm('确定要删除这场考试吗？这将同时删除所有相关的成绩记录！')) return;

    try {
        await API.deleteExam(id);
        showNotification('考试删除成功', 'success');
        await loadExams();
        await loadInitialData();
        await loadDashboard();
    } catch (error) {
        showNotification('删除失败: ' + error.message, 'error');
    }
}

// ========== 科目管理模态框 ==========
function showSubjectModal(id = null) {
    const modal = document.getElementById('subjectModal');
    const title = document.getElementById('subjectModalTitle');

    if (id) {
        title.textContent = '编辑科目';
        loadSubjectData(id);
    } else {
        title.textContent = '添加科目';
        document.getElementById('subjectForm').reset();
        document.getElementById('subjectEditId').value = '';
    }
    modal.classList.add('show');
}

function closeSubjectModal() {
    document.getElementById('subjectModal').classList.remove('show');
}

async function loadSubjectData(id) {
    try {
        const response = await API.getSubject(id);
        const subject = response.data;
        document.getElementById('subjectEditId').value = subject.id;
        document.getElementById('subjectFormCode').value = safeValue(subject.subject_code);
        document.getElementById('subjectFormName').value = safeValue(subject.subject_name);
        document.getElementById('subjectFormCategory').value = safeValue(subject.category);
        document.getElementById('subjectFormFullScore').value = safeValue(subject.full_score, 100);
        document.getElementById('subjectFormPassScore').value = safeValue(subject.pass_score, 60);
        document.getElementById('subjectFormCredit').value = safeValue(subject.credit);
        document.getElementById('subjectFormDescription').value = safeValue(subject.description);
    } catch (error) {
        showNotification('加载科目数据失败: ' + error.message, 'error');
    }
}

async function saveSubject() {
    const editId = document.getElementById('subjectEditId').value;
    const subjectData = {
        subject_code: document.getElementById('subjectFormCode').value.trim().toUpperCase(),
        subject_name: document.getElementById('subjectFormName').value.trim(),
        category: document.getElementById('subjectFormCategory').value.trim(),
        full_score: parseFloat(document.getElementById('subjectFormFullScore').value),
        pass_score: parseFloat(document.getElementById('subjectFormPassScore').value),
        credit: parseFloat(document.getElementById('subjectFormCredit').value) || null,
        description: document.getElementById('subjectFormDescription').value.trim(),
        status: 'active'
    };

    if (!subjectData.subject_code || !subjectData.subject_name) {
        showNotification('请填写必填项', 'error');
        return;
    }

    try {
        if (editId) {
            await API.updateSubject(editId, subjectData);
            showNotification('科目更新成功', 'success');
        } else {
            await API.createSubject(subjectData);
            showNotification('科目添加成功', 'success');
        }
        closeSubjectModal();
        await loadSubjects();
        await loadInitialData();
    } catch (error) {
        showNotification('保存失败: ' + error.message, 'error');
    }
}

function editSubject(id) {
    showSubjectModal(id);
}

// ========== 班级管理模态框 ==========
function showClassModal(id = null) {
    const modal = document.getElementById('classModal');
    const title = document.getElementById('classModalTitle');

    if (id) {
        title.textContent = '编辑班级';
        loadClassData(id);
    } else {
        title.textContent = '添加班级';
        document.getElementById('classForm').reset();
        document.getElementById('classEditId').value = '';
    }
    modal.classList.add('show');
}

function closeClassModal() {
    document.getElementById('classModal').classList.remove('show');
}

async function loadClassData(id) {
    try {
        const response = await API.getClass(id);
        const classInfo = response.data;
        document.getElementById('classEditId').value = classInfo.id;
        document.getElementById('classFormName').value = safeValue(classInfo.class_name);
        document.getElementById('classFormGradeLevel').value = safeValue(classInfo.grade_level);
        document.getElementById('classFormYear').value = safeValue(classInfo.academic_year);
        document.getElementById('classFormDescription').value = safeValue(classInfo.description);
    } catch (error) {
        showNotification('加载班级数据失败: ' + error.message, 'error');
    }
}

async function saveClass() {
    const editId = document.getElementById('classEditId').value;
    const classData = {
        class_name: document.getElementById('classFormName').value.trim(),
        grade_level: parseInt(document.getElementById('classFormGradeLevel').value),
        academic_year: document.getElementById('classFormYear').value.trim(),
        description: document.getElementById('classFormDescription').value.trim(),
        status: 'active'
    };

    if (!classData.class_name || !classData.grade_level) {
        showNotification('请填写必填项', 'error');
        return;
    }

    try {
        if (editId) {
            await API.updateClass(editId, classData);
            showNotification('班级更新成功', 'success');
        } else {
            await API.createClass(classData);
            showNotification('班级创建成功', 'success');
        }
        closeClassModal();
        await loadClasses();
    } catch (error) {
        showNotification('保存失败: ' + error.message, 'error');
    }
}

function editClass(id) {
    showClassModal(id);
}

async function deleteClass(id) {
    if (!confirm('确定要删除这个班级吗？')) return;

    try {
        await API.deleteClass(id);
        showNotification('班级删除成功', 'success');
        await loadClasses();
    } catch (error) {
        showNotification('删除失败: ' + error.message, 'error');
    }
}

// ========== 补全科目和班级加载逻辑 ==========
async function loadSubjects() {
    try {
        const response = await API.getSubjects();
        displaySubjects(response.data);
    } catch (error) {
        console.error('加载科目失败:', error);
        showNotification('加载科目失败', 'error');
    }
}

function displaySubjects(subjects) {
    const grid = document.getElementById('subjectsGrid');
    if (!grid) return;

    if (!subjects || subjects.length === 0) {
        grid.innerHTML = '<p class="no-data">暂无科目数据</p>';
        return;
    }

    grid.innerHTML = subjects.map(subject => `
        <div class="card subject-card">
            <div class="card-header">
                <h3>${subject.subject_name}</h3>
                <span class="badge badge-info">${subject.subject_code}</span>
            </div>
            <div class="card-body">
                <p><strong>类别:</strong> ${subject.category || '-'}</p>
                <p><strong>满分/及格:</strong> ${subject.full_score} / ${subject.pass_score}</p>
                <p><strong>学分:</strong> ${subject.credit || '-'}</p>
                <div class="card-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editSubject(${subject.id})">编辑</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteSubject(${subject.id})">删除</button>
                </div>
            </div>
        </div>
    `).join('');
}

async function deleteSubject(id) {
    if (!confirm('确定要删除这个科目吗？这将同时删除相关的成绩记录！')) return;

    try {
        await API.deleteSubject(id);
        showNotification('科目删除成功', 'success');
        await loadSubjects();
        await loadInitialData();
    } catch (error) {
        showNotification('删除失败: ' + error.message, 'error');
    }
}

async function loadClasses() {
    try {
        const response = await API.getClasses();
        displayClasses(response.data);
    } catch (error) {
        console.error('加载班级失败:', error);
        showNotification('加载班级失败', 'error');
    }
}

function displayClasses(classes) {
    const grid = document.getElementById('classesGrid');
    if (!grid) return;

    if (!classes || classes.length === 0) {
        grid.innerHTML = '<p class="no-data">暂无班级数据</p>';
        return;
    }

    grid.innerHTML = classes.map(cls => `
        <div class="card class-card">
            <div class="card-header">
                <h3>${cls.class_name}</h3>
                <span class="badge badge-primary">${cls.grade_level}年级</span>
            </div>
            <div class="card-body">
                <p><strong>学年:</strong> ${cls.academic_year || '-'}</p>
                <p><strong>学生人数:</strong> ${cls.student_count || 0}</p>
                <p class="description">${cls.description || '暂无描述'}</p>
                <div class="card-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editClass(${cls.id})">编辑</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteClass(${cls.id})">删除</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ========== 工具函数 ==========
function displayPagination(containerId, pagination, callback) {
    const container = document.getElementById(containerId);
    if (!pagination || pagination.totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';

    // 上一页
    html += `<button ${pagination.page === 1 ? 'disabled' : ''} onclick="changePage(${pagination.page - 1}, '${callback.name}')">上一页</button>`;

    // 页码
    for (let i = 1; i <= pagination.totalPages; i++) {
        if (i === pagination.page) {
            html += `<button class="active">${i}</button>`;
        } else if (i === 1 || i === pagination.totalPages || Math.abs(i - pagination.page) <= 2) {
            html += `<button onclick="changePage(${i}, '${callback.name}')">${i}</button>`;
        } else if (i === pagination.page - 3 || i === pagination.page + 3) {
            html += `<button disabled>...</button>`;
        }
    }

    // 下一页
    html += `<button ${pagination.page === pagination.totalPages ? 'disabled' : ''} onclick="changePage(${pagination.page + 1}, '${callback.name}')">下一页</button>`;

    container.innerHTML = html;
}

function changePage(page, callbackName) {
    if (callbackName === 'loadGrades') {
        currentGradePage = page;
        loadGrades();
    } else if (callbackName === 'loadStudents') {
        currentStudentPage = page;
        loadStudents();
    }
}

function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;

    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    notification.innerHTML = `
        <span style="font-size: 20px;">${icon}</span>
        <span>${message}</span>
    `;

    container.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 辅助函数
function getGenderText(gender) {
    const map = { male: '男', female: '女', other: '其他' };
    return map[gender] || '-';
}

function getStatusText(status) {
    const map = { active: '在读', graduated: '已毕业', transferred: '已转学', suspended: '休学' };
    return map[status] || status;
}

function getStatusColor(status) {
    const map = { active: 'success', graduated: 'info', transferred: 'warning', suspended: 'danger' };
    return map[status] || 'info';
}

function getExamTypeText(type) {
    const map = { midterm: '期中考试', final: '期末考试', quiz: '小测验', monthly: '月考', other: '其他' };
    return map[type] || type;
}

function getExamStatusText(status) {
    const map = { scheduled: '已安排', ongoing: '进行中', completed: '已完成', cancelled: '已取消' };
    return map[status] || status;
}

function getExamStatusColor(status) {
    const map = { scheduled: 'info', ongoing: 'warning', completed: 'success', cancelled: 'danger' };
    return map[status] || 'info';
}

function getSemesterText(semester) {
    const map = { first: '第一学期', second: '第二学期' };
    return map[semester] || '-';
}

