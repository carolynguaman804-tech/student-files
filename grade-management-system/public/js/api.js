// API 配置
// 自动判断环境：本地开发使用 localhost，生产环境使用服务器地址
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : 'http://192.168.11.51:3000/api';  // 你的服务器地址

// 如果前后端部署在同一服务器，可以使用相对路径（推荐）：
// const API_BASE_URL = '/api';

// API 请求封装
class API {
    static async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || '请求失败');
            }
            
            return data;
        } catch (error) {
            console.error('API请求错误:', error);
            throw error;
        }
    }

    // 成绩相关
    static async getGrades(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/grades?${queryString}`);
    }

    static async getGrade(id) {
        return this.request(`/grades/${id}`);
    }

    static async createGrade(data) {
        return this.request('/grades', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    static async updateGrade(id, data) {
        return this.request(`/grades/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    static async deleteGrade(id) {
        return this.request(`/grades/${id}`, {
            method: 'DELETE'
        });
    }

    static async batchCreateGrades(grades) {
        return this.request('/grades/batch', {
            method: 'POST',
            body: JSON.stringify({ grades })
        });
    }

    static async getStudentExamGrades(studentId, examId) {
        return this.request(`/grades/student/${studentId}/exam/${examId}`);
    }

    static async calculateRankings(examId) {
        return this.request(`/grades/exam/${examId}/calculate-rankings`, {
            method: 'POST'
        });
    }

    // 学生相关
    static async getStudents(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/students?${queryString}`);
    }

    static async getStudent(id) {
        return this.request(`/students/${id}`);
    }

    static async createStudent(data) {
        return this.request('/students', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    static async updateStudent(id, data) {
        return this.request(`/students/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    static async deleteStudent(id) {
        return this.request(`/students/${id}`, {
            method: 'DELETE'
        });
    }

    // 科目相关
    static async getSubjects(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/subjects?${queryString}`);
    }

    static async getSubject(id) {
        return this.request(`/subjects/${id}`);
    }

    static async createSubject(data) {
        return this.request('/subjects', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    static async updateSubject(id, data) {
        return this.request(`/subjects/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    static async deleteSubject(id) {
        return this.request(`/subjects/${id}`, {
            method: 'DELETE'
        });
    }

    // 考试相关
    static async getExams(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/exams?${queryString}`);
    }

    static async getExam(id) {
        return this.request(`/exams/${id}`);
    }

    static async createExam(data) {
        return this.request('/exams', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    static async updateExam(id, data) {
        return this.request(`/exams/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    static async deleteExam(id) {
        return this.request(`/exams/${id}`, {
            method: 'DELETE'
        });
    }

    static async getExamStats(id) {
        return this.request(`/exams/${id}/stats`);
    }

    // 班级相关
    static async getClasses(params = {}) {
        const queryString = new URLSearchParams(params).toString();
        return this.request(`/classes?${queryString}`);
    }

    static async getClass(id) {
        return this.request(`/classes/${id}`);
    }

    static async createClass(data) {
        return this.request('/classes', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    static async updateClass(id, data) {
        return this.request(`/classes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    static async deleteClass(id) {
        return this.request(`/classes/${id}`, {
            method: 'DELETE'
        });
    }

    // 健康检查
    static async healthCheck() {
        return this.request('/health');
    }
}

