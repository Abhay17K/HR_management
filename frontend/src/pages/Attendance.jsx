import { useState, useEffect } from 'react';
import { attendanceAPI, employeeAPI } from '../services/api';

const Attendance = () => {
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [showLeaveForm, setShowLeaveForm] = useState(false);
    const [leaveFormData, setLeaveFormData] = useState({
        employee_id: '',
        leave_type: 'Casual',
        start_date: '',
        end_date: '',
        reason: '',
    });

    useEffect(() => {
        loadEmployees();
        loadAttendance();
        loadLeaveRequests();
    }, []);

    const loadEmployees = async () => {
        try {
            const response = await employeeAPI.getAll();
            setEmployees(response.data.filter(e => e.is_active));
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    };

    const loadAttendance = async () => {
        try {
            const response = await attendanceAPI.getAll();
            setAttendanceRecords(response.data);
        } catch (error) {
            console.error('Error loading attendance:', error);
        }
    };

    const loadLeaveRequests = async () => {
        try {
            const response = await attendanceAPI.getLeaveRequests();
            setLeaveRequests(response.data);
        } catch (error) {
            console.error('Error loading leave requests:', error);
        }
    };

    const handleCheckIn = async () => {
        if (!selectedEmployee) {
            alert('Please select an employee');
            return;
        }
        try {
            await attendanceAPI.checkIn(parseInt(selectedEmployee));
            alert('Checked in successfully!');
            loadAttendance();
            setSelectedEmployee('');
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to check in');
        }
    };

    const handleCheckOut = async () => {
        if (!selectedEmployee) {
            alert('Please select an employee');
            return;
        }
        try {
            await attendanceAPI.checkOut(parseInt(selectedEmployee));
            alert('Checked out successfully!');
            loadAttendance();
            setSelectedEmployee('');
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to check out');
        }
    };

    const handleLeaveSubmit = async (e) => {
        e.preventDefault();
        try {
            await attendanceAPI.createLeave({
                ...leaveFormData,
                employee_id: parseInt(leaveFormData.employee_id),
            });
            setShowLeaveForm(false);
            setLeaveFormData({
                employee_id: '',
                leave_type: 'Casual',
                start_date: '',
                end_date: '',
                reason: '',
            });
            loadLeaveRequests();
            alert('Leave request submitted successfully!');
        } catch (error) {
            alert('Failed to submit leave request');
        }
    };

    const handleApproveLeave = async (id) => {
        try {
            await attendanceAPI.approveLeave(id);
            loadLeaveRequests();
            alert('Leave approved successfully!');
        } catch (error) {
            alert('Failed to approve leave');
        }
    };

    const handleRejectLeave = async (id) => {
        try {
            await attendanceAPI.rejectLeave(id);
            loadLeaveRequests();
            alert('Leave rejected');
        } catch (error) {
            alert('Failed to reject leave');
        }
    };

    const getEmployeeName = (empId) => {
        const emp = employees.find(e => e.id === empId);
        return emp ? emp.full_name : `Employee #${empId}`;
    };

    const todayRecords = attendanceRecords.filter(r => r.date === new Date().toISOString().split('T')[0]);

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                <div className="page-header">
                    <h1 className="page-title">Attendance Management</h1>
                    <p className="page-subtitle">Track employee attendance and manage leave requests</p>
                </div>

                {/* Check In/Out Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Mark Attendance</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="input-label">Select Employee</label>
                                <select
                                    className="input-field"
                                    value={selectedEmployee}
                                    onChange={(e) => setSelectedEmployee(e.target.value)}
                                >
                                    <option value="">Choose an employee...</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} - {emp.department}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={handleCheckIn} className="btn-success flex-1">
                                    ✓ Check In
                                </button>
                                <button onClick={handleCheckOut} className="btn-warning flex-1">
                                    ✓ Check Out
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Leave Management</h2>
                        </div>
                        <button
                            onClick={() => setShowLeaveForm(!showLeaveForm)}
                            className={showLeaveForm ? 'btn-secondary w-full' : 'btn-primary w-full'}
                        >
                            {showLeaveForm ? '✕ Cancel' : '+ Request Leave'}
                        </button>
                        <div className="mt-4 text-sm text-gray-600">
                            <p>Pending Requests: <span className="font-semibold">{leaveRequests.filter(l => l.status === 'Pending').length}</span></p>
                        </div>
                    </div>
                </div>

                {/* Leave Request Form */}
                {showLeaveForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Submit Leave Request</h2>
                        </div>
                        <form onSubmit={handleLeaveSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Employee</label>
                                <select
                                    className="input-field"
                                    value={leaveFormData.employee_id}
                                    onChange={(e) => setLeaveFormData({ ...leaveFormData, employee_id: e.target.value })}
                                    required
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="input-label">Leave Type</label>
                                <select
                                    className="input-field"
                                    value={leaveFormData.leave_type}
                                    onChange={(e) => setLeaveFormData({ ...leaveFormData, leave_type: e.target.value })}
                                >
                                    <option value="Casual">Casual Leave</option>
                                    <option value="Sick">Sick Leave</option>
                                    <option value="Annual">Annual Leave</option>
                                </select>
                            </div>
                            <div>
                                <label className="input-label">Start Date</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={leaveFormData.start_date}
                                    onChange={(e) => setLeaveFormData({ ...leaveFormData, start_date: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">End Date</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={leaveFormData.end_date}
                                    onChange={(e) => setLeaveFormData({ ...leaveFormData, end_date: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="input-label">Reason</label>
                                <textarea
                                    className="input-field"
                                    value={leaveFormData.reason}
                                    onChange={(e) => setLeaveFormData({ ...leaveFormData, reason: e.target.value })}
                                    rows="3"
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Submit Leave Request
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Leave Requests Table */}
                <div className="card mb-6">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Leave Requests</h2>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead className="table-header">
                                <tr>
                                    <th>Employee</th>
                                    <th>Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Reason</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaveRequests.map((leave) => (
                                    <tr key={leave.id} className="table-row">
                                        <td>{getEmployeeName(leave.employee_id)}</td>
                                        <td>{leave.leave_type}</td>
                                        <td>{leave.start_date}</td>
                                        <td>{leave.end_date}</td>
                                        <td className="max-w-xs truncate">{leave.reason}</td>
                                        <td>
                                            <span className={`badge ${leave.status === 'Approved' ? 'badge-success' :
                                                    leave.status === 'Rejected' ? 'badge-danger' :
                                                        'badge-warning'
                                                }`}>
                                                {leave.status}
                                            </span>
                                        </td>
                                        <td>
                                            {leave.status === 'Pending' && (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleApproveLeave(leave.id)}
                                                        className="btn-success text-sm py-1 px-3"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectLeave(leave.id)}
                                                        className="btn-danger text-sm py-1 px-3"
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {leaveRequests.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No leave requests found</p>
                        )}
                    </div>
                </div>

                {/* Today's Attendance */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Today&apos;s Attendance</h2>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead className="table-header">
                                <tr>
                                    <th>Employee</th>
                                    <th>Date</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {todayRecords.slice(0, 20).map((record) => (
                                    <tr key={record.id} className="table-row">
                                        <td>{getEmployeeName(record.employee_id)}</td>
                                        <td>{record.date}</td>
                                        <td>{new Date(record.check_in).toLocaleTimeString()}</td>
                                        <td>
                                            {record.check_out ? new Date(record.check_out).toLocaleTimeString() : '-'}
                                        </td>
                                        <td>
                                            <span className="badge badge-success">{record.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {todayRecords.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No attendance records for today</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
