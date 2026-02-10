import { useState, useEffect } from 'react';
import { learningAPI, employeeAPI } from '../services/api';

const Learning = () => {
    const [courses, setCourses] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showCourseForm, setShowCourseForm] = useState(false);
    const [showEnrollForm, setShowEnrollForm] = useState(false);
    const [courseFormData, setCourseFormData] = useState({
        title: '',
        description: '',
        duration_hours: '',
        category: '',
    });
    const [enrollFormData, setEnrollFormData] = useState({
        employee_id: '',
        course_id: '',
    });

    useEffect(() => {
        loadCourses();
        loadEnrollments();
        loadEmployees();
    }, []);

    const loadCourses = async () => {
        try {
            const response = await learningAPI.getCourses();
            setCourses(response.data);
        } catch (error) {
            console.error('Error loading courses:', error);
        }
    };

    const loadEnrollments = async () => {
        try {
            const response = await learningAPI.getEnrollments({});
            setEnrollments(response.data);
        } catch (error) {
            console.error('Error loading enrollments:', error);
        }
    };

    const loadEmployees = async () => {
        try {
            const response = await employeeAPI.getAll();
            setEmployees(response.data.filter(e => e.is_active));
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    };

    const handleCourseSubmit = async (e) => {
        e.preventDefault();
        try {
            await learningAPI.createCourse({
                ...courseFormData,
                duration_hours: parseInt(courseFormData.duration_hours),
            });
            setShowCourseForm(false);
            setCourseFormData({
                title: '',
                description: '',
                duration_hours: '',
                category: '',
            });
            loadCourses();
            alert('Course created successfully!');
        } catch (error) {
            alert('Failed to create course');
        }
    };

    const handleEnrollSubmit = async (e) => {
        e.preventDefault();
        try {
            await learningAPI.enroll({
                employee_id: parseInt(enrollFormData.employee_id),
                course_id: parseInt(enrollFormData.course_id),
            });
            setShowEnrollForm(false);
            setEnrollFormData({
                employee_id: '',
                course_id: '',
            });
            loadEnrollments();
            alert('Employee enrolled successfully!');
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to enroll employee');
        }
    };

    const handleUpdateProgress = async (enrollmentId) => {
        const progress = parseInt(prompt('Enter progress percentage (0-100):'));
        if (progress >= 0 && progress <= 100) {
            try {
                await learningAPI.updateProgress(enrollmentId, progress);
                loadEnrollments();
                alert('Progress updated successfully!');
            } catch (error) {
                alert('Failed to update progress');
            }
        } else {
            alert('Invalid progress value');
        }
    };

    const getEmployeeName = (empId) => {
        const emp = employees.find(e => e.id === empId);
        return emp ? emp.full_name : `Employee #${empId}`;
    };

    const getCourseName = (courseId) => {
        const course = courses.find(c => c.id === courseId);
        return course ? course.title : `Course #${courseId}`;
    };

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                <div className="page-header">
                    <h1 className="page-title">Learning & Development</h1>
                    <p className="page-subtitle">Manage training courses and employee development</p>
                </div>

                {/* Action Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Course Management</h2>
                        </div>
                        <button
                            onClick={() => setShowCourseForm(!showCourseForm)}
                            className={showCourseForm ? 'btn-secondary w-full' : 'btn-primary w-full'}
                        >
                            {showCourseForm ? '✕ Cancel' : '+ Create Course'}
                        </button>
                        <div className="mt-4 text-sm text-gray-600">
                            <p>Total Courses: <span className="font-semibold">{courses.length}</span></p>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Enrollment Management</h2>
                        </div>
                        <button
                            onClick={() => setShowEnrollForm(!showEnrollForm)}
                            className={showEnrollForm ? 'btn-secondary w-full' : 'btn-primary w-full'}
                        >
                            {showEnrollForm ? '✕ Cancel' : '+ Enroll Employee'}
                        </button>
                        <div className="mt-4 text-sm text-gray-600">
                            <p>Total Enrollments: <span className="font-semibold">{enrollments.length}</span></p>
                        </div>
                    </div>
                </div>

                {/* Course Form */}
                {showCourseForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Create New Course</h2>
                        </div>
                        <form onSubmit={handleCourseSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Course Title</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={courseFormData.title}
                                    onChange={(e) => setCourseFormData({ ...courseFormData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Duration (hours)</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={courseFormData.duration_hours}
                                    onChange={(e) => setCourseFormData({ ...courseFormData, duration_hours: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Category</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={courseFormData.category}
                                    onChange={(e) => setCourseFormData({ ...courseFormData, category: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="input-label">Description</label>
                                <textarea
                                    className="input-field"
                                    value={courseFormData.description}
                                    onChange={(e) => setCourseFormData({ ...courseFormData, description: e.target.value })}
                                    rows="3"
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Create Course
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Enroll Form */}
                {showEnrollForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Enroll Employee in Course</h2>
                        </div>
                        <form onSubmit={handleEnrollSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Employee</label>
                                <select
                                    className="input-field"
                                    value={enrollFormData.employee_id}
                                    onChange={(e) => setEnrollFormData({ ...enrollFormData, employee_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} - {emp.department}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="input-label">Course</label>
                                <select
                                    className="input-field"
                                    value={enrollFormData.course_id}
                                    onChange={(e) => setEnrollFormData({ ...enrollFormData, course_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Course</option>
                                    {courses.map((course) => (
                                        <option key={course.id} value={course.id}>
                                            {course.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Enroll Employee
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Available Courses */}
                <div className="card mb-6">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Available Courses</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {courses.map((course) => (
                            <div key={course.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow bg-gray-50">
                                <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-2xl">📚</span>
                                    <h3 className="font-semibold text-gray-900">{course.title}</h3>
                                </div>
                                <p className="text-gray-600 text-sm mb-3">{course.description}</p>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-600">{course.duration_hours} hours</span>
                                    <span className="badge badge-info">{course.category}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                    {courses.length === 0 && (
                        <p className="text-center text-gray-500 py-8">No courses available</p>
                    )}
                </div>

                {/* Enrollments Table */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Enrollments & Progress</h2>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead className="table-header">
                                <tr>
                                    <th>Employee</th>
                                    <th>Course</th>
                                    <th>Enrollment Date</th>
                                    <th>Progress</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {enrollments.slice(0, 50).map((enrollment) => (
                                    <tr key={enrollment.id} className="table-row">
                                        <td>{getEmployeeName(enrollment.employee_id)}</td>
                                        <td>{getCourseName(enrollment.course_id)}</td>
                                        <td>{new Date(enrollment.enrollment_date).toLocaleDateString()}</td>
                                        <td>
                                            <div className="flex items-center space-x-2">
                                                <div className="flex-1 progress-bar">
                                                    <div
                                                        className="progress-fill"
                                                        style={{ width: `${enrollment.progress_percentage}%` }}
                                                    />
                                                </div>
                                                <span className="text-sm font-medium">{enrollment.progress_percentage}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`badge ${enrollment.status === 'Completed' ? 'badge-success' :
                                                    enrollment.status === 'Dropped' ? 'badge-danger' :
                                                        'badge-info'
                                                }`}>
                                                {enrollment.status}
                                            </span>
                                        </td>
                                        <td>
                                            {enrollment.status === 'In Progress' && (
                                                <button
                                                    onClick={() => handleUpdateProgress(enrollment.id)}
                                                    className="btn-primary text-sm py-1 px-3"
                                                >
                                                    Update
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {enrollments.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No enrollments found</p>
                        )}
                        {enrollments.length > 50 && (
                            <p className="text-center text-gray-500 py-4 text-sm">Showing first 50 of {enrollments.length} enrollments</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Learning;
