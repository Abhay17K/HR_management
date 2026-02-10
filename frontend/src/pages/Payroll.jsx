import { useState, useEffect } from 'react';
import { payrollAPI, employeeAPI } from '../services/api';

const Payroll = () => {
    const [payrollRecords, setPayrollRecords] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        employee_id: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        basic_salary: '',
        allowances: 0,
        deductions: 0,
    });

    useEffect(() => {
        loadPayroll();
        loadEmployees();
    }, []);

    const loadPayroll = async () => {
        try {
            const response = await payrollAPI.getAll({});
            setPayrollRecords(response.data);
        } catch (error) {
            console.error('Error loading payroll:', error);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await payrollAPI.create({
                ...formData,
                employee_id: parseInt(formData.employee_id),
                basic_salary: parseFloat(formData.basic_salary),
                allowances: parseFloat(formData.allowances),
                deductions: parseFloat(formData.deductions),
            });
            setShowForm(false);
            setFormData({
                employee_id: '',
                month: new Date().getMonth() + 1,
                year: new Date().getFullYear(),
                basic_salary: '',
                allowances: 0,
                deductions: 0,
            });
            loadPayroll();
            alert('Payroll created successfully!');
        } catch (error) {
            alert('Failed to create payroll');
        }
    };

    const handleProcess = async (id) => {
        try {
            await payrollAPI.process(id);
            loadPayroll();
            alert('Payroll processed successfully!');
        } catch (error) {
            alert('Failed to process payroll');
        }
    };

    const handleMarkPaid = async (id) => {
        try {
            await payrollAPI.markPaid(id);
            loadPayroll();
            alert('Marked as paid successfully!');
        } catch (error) {
            alert('Failed to mark as paid');
        }
    };

    const handleGenerateMonthly = async () => {
        const month = parseInt(prompt('Enter month (1-12):'));
        const year = parseInt(prompt('Enter year:'));
        if (month && year && month >= 1 && month <= 12) {
            try {
                await payrollAPI.generateMonthly(month, year);
                loadPayroll();
                alert('Monthly payroll generated successfully!');
            } catch (error) {
                alert('Failed to generate monthly payroll');
            }
        } else {
            alert('Invalid month or year');
        }
    };

    const getEmployeeName = (empId) => {
        const emp = employees.find(e => e.id === empId);
        return emp ? emp.full_name : `Employee #${empId}`;
    };

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                <div className="page-header">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="page-title">Payroll Management</h1>
                            <p className="page-subtitle">Manage employee salaries and payroll processing</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={handleGenerateMonthly} className="btn-secondary">
                                📅 Generate Monthly
                            </button>
                            <button onClick={() => setShowForm(!showForm)} className={showForm ? 'btn-secondary' : 'btn-primary'}>
                                {showForm ? '✕ Cancel' : '+ Add Payroll'}
                            </button>
                        </div>
                    </div>
                </div>

                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Create Payroll Record</h2>
                        </div>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Employee</label>
                                <select
                                    className="input-field"
                                    value={formData.employee_id}
                                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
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
                                <label className="input-label">Month</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.month}
                                    onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}
                                    min="1"
                                    max="12"
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Year</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.year}
                                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Basic Salary</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.basic_salary}
                                    onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Allowances</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.allowances}
                                    onChange={(e) => setFormData({ ...formData, allowances: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="input-label">Deductions</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.deductions}
                                    onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Create Payroll Record
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Payroll Table */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="text-lg font-semibold text-gray-900">Payroll Records ({payrollRecords.length})</h2>
                    </div>
                    <div className="table-container">
                        <table className="table">
                            <thead className="table-header">
                                <tr>
                                    <th>Employee</th>
                                    <th>Period</th>
                                    <th>Basic Salary</th>
                                    <th>Allowances</th>
                                    <th>Deductions</th>
                                    <th>Net Salary</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payrollRecords.slice(0, 50).map((record) => (
                                    <tr key={record.id} className="table-row">
                                        <td>{getEmployeeName(record.employee_id)}</td>
                                        <td>{record.month}/{record.year}</td>
                                        <td>${record.basic_salary.toLocaleString()}</td>
                                        <td>${record.allowances.toLocaleString()}</td>
                                        <td>${record.deductions.toLocaleString()}</td>
                                        <td className="font-semibold">${record.net_salary.toLocaleString()}</td>
                                        <td>
                                            <span className={`badge ${record.status === 'Paid' ? 'badge-success' :
                                                    record.status === 'Processed' ? 'badge-info' :
                                                        'badge-warning'
                                                }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex gap-2">
                                                {record.status === 'Pending' && (
                                                    <button
                                                        onClick={() => handleProcess(record.id)}
                                                        className="btn-primary text-sm py-1 px-3"
                                                    >
                                                        Process
                                                    </button>
                                                )}
                                                {record.status === 'Processed' && (
                                                    <button
                                                        onClick={() => handleMarkPaid(record.id)}
                                                        className="btn-success text-sm py-1 px-3"
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {payrollRecords.length === 0 && (
                            <p className="text-center text-gray-500 py-8">No payroll records found</p>
                        )}
                        {payrollRecords.length > 50 && (
                            <p className="text-center text-gray-500 py-4 text-sm">Showing first 50 of {payrollRecords.length} records</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payroll;
