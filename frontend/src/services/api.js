import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Employee API
export const employeeAPI = {
    getAll: () => api.get('/employees'),
    getById: (id) => api.get(`/employees/${id}`),
    create: (data) => api.post('/employees', data),
    update: (id, data) => api.put(`/employees/${id}`, data),
    delete: (id) => api.delete(`/employees/${id}`),
};

// Attendance API
export const attendanceAPI = {
    checkIn: (employeeId) => api.post('/attendance/checkin', null, { params: { employee_id: employeeId } }),
    checkOut: (employeeId) => api.post('/attendance/checkout', null, { params: { employee_id: employeeId } }),
    getAll: (employeeId) => api.get('/attendance', { params: { employee_id: employeeId } }),
    createLeave: (data) => api.post('/attendance/leave', data),
    getLeaveRequests: (employeeId) => api.get('/attendance/leave', { params: { employee_id: employeeId } }),
    approveLeave: (id) => api.put(`/attendance/leave/${id}/approve`),
    rejectLeave: (id) => api.put(`/attendance/leave/${id}/reject`),
};

// Payroll API
export const payrollAPI = {
    getAll: (params) => api.get('/payroll', { params }),
    getById: (id) => api.get(`/payroll/${id}`),
    create: (data) => api.post('/payroll', data),
    process: (id) => api.put(`/payroll/${id}/process`),
    markPaid: (id) => api.put(`/payroll/${id}/pay`),
    generateMonthly: (month, year) => api.post('/payroll/generate-monthly', null, { params: { month, year } }),
};

// Legal API
export const legalAPI = {
    getAll: (documentType) => api.get('/legal', { params: { document_type: documentType } }),
    getById: (id) => api.get(`/legal/${id}`),
    create: (data) => api.post('/legal', data),
    delete: (id) => api.delete(`/legal/${id}`),
};

// Learning API
export const learningAPI = {
    getCourses: (category) => api.get('/learning/courses', { params: { category } }),
    getCourseById: (id) => api.get(`/learning/courses/${id}`),
    createCourse: (data) => api.post('/learning/courses', data),
    enroll: (data) => api.post('/learning/enrollments', data),
    getEnrollments: (params) => api.get('/learning/enrollments', { params }),
    updateProgress: (id, progress) => api.put(`/learning/enrollments/${id}/progress`, null, { params: { progress } }),
};

export default api;
