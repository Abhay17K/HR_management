import { useState, useEffect } from 'react';
import { employeeAPI, attendanceAPI, payrollAPI, learningAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalEmployees: 0,
        presentToday: 0,
        pendingPayroll: 0,
        activeCourses: 0,
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [employees, attendance, payroll, courses] = await Promise.all([
                employeeAPI.getAll(),
                attendanceAPI.getAll(),
                payrollAPI.getAll({ status: 'Pending' }),
                learningAPI.getCourses(),
            ]);

            const today = new Date().toISOString().split('T')[0];
            const presentToday = attendance.data.filter(a =>
                a.date === today && a.status === 'Present'
            ).length;

            setStats({
                totalEmployees: employees.data.length,
                presentToday: presentToday,
                pendingPayroll: payroll.data.length,
                activeCourses: courses.data.length,
            });
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                {/* Page Header */}
                <div className="page-header">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Overview of your HR management system</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <div className="stat-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Total Employees</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {loading ? '...' : stats.totalEmployees.toLocaleString()}
                                </p>
                                <p className="text-xs text-green-600 mt-1">↑ Active workforce</p>
                            </div>
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">👥</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Present Today</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {loading ? '...' : stats.presentToday.toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Attendance marked</p>
                            </div>
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">✅</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Pending Payroll</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {loading ? '...' : stats.pendingPayroll.toLocaleString()}
                                </p>
                                <p className="text-xs text-orange-600 mt-1">Requires processing</p>
                            </div>
                            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">💰</span>
                            </div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 mb-1">Active Courses</p>
                                <p className="text-3xl font-bold text-gray-900">
                                    {loading ? '...' : stats.activeCourses}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Training programs</p>
                            </div>
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                <span className="text-2xl">📚</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="card mb-6">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <button
                            onClick={() => navigate('/employees')}
                            className="btn-primary text-left flex items-center justify-between"
                        >
                            <span>Add Employee</span>
                            <span>→</span>
                        </button>
                        <button
                            onClick={() => navigate('/attendance')}
                            className="btn-primary text-left flex items-center justify-between"
                        >
                            <span>Mark Attendance</span>
                            <span>→</span>
                        </button>
                        <button
                            onClick={() => navigate('/payroll')}
                            className="btn-primary text-left flex items-center justify-between"
                        >
                            <span>Process Payroll</span>
                            <span>→</span>
                        </button>
                        <button
                            onClick={() => navigate('/legal')}
                            className="btn-primary text-left flex items-center justify-between"
                        >
                            <span>Upload Document</span>
                            <span>→</span>
                        </button>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
                        </div>
                        <div className="space-y-3">
                            {[
                                { action: 'New employee onboarded', time: '2 hours ago', type: 'success' },
                                { action: 'Payroll processed for January', time: '5 hours ago', type: 'info' },
                                { action: 'Leave request approved', time: '1 day ago', type: 'success' },
                                { action: 'Compliance document uploaded', time: '2 days ago', type: 'info' },
                            ].map((activity, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-100">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-2 rounded-full ${activity.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                                        <span className="text-sm text-gray-900">{activity.action}</span>
                                    </div>
                                    <span className="text-xs text-gray-500">{activity.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">System Status</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-700">Database Health</span>
                                    <span className="text-sm font-medium text-green-600">Excellent</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill bg-green-600" style={{ width: '98%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-700">API Response Time</span>
                                    <span className="text-sm font-medium text-green-600">Fast</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill bg-green-600" style={{ width: '95%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-700">Storage Usage</span>
                                    <span className="text-sm font-medium text-blue-600">45%</span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: '45%' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
