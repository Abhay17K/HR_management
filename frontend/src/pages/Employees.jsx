import { useState, useEffect } from 'react';
import { employeeAPI } from '../services/api';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        full_name: '',
        phone: '',
        department: '',
        position: '',
        hire_date: '',
        salary: '',
    });

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const response = await employeeAPI.getAll();
            setEmployees(response.data);
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await employeeAPI.create({
                ...formData,
                salary: parseFloat(formData.salary),
            });
            setShowForm(false);
            setFormData({
                email: '',
                full_name: '',
                phone: '',
                department: '',
                position: '',
                hire_date: '',
                salary: '',
            });
            loadEmployees();
            alert('Employee created successfully!');
        } catch (error) {
            console.error('Error creating employee:', error);
            alert('Failed to create employee');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to deactivate this employee?')) {
            try {
                await employeeAPI.delete(id);
                loadEmployees();
                alert('Employee deactivated successfully!');
            } catch (error) {
                console.error('Error deleting employee:', error);
            }
        }
    };

    const departments = [...new Set(employees.map(e => e.department))].sort();

    const filteredEmployees = employees.filter(emp => {
        const matchesSearch = emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = !filterDept || emp.department === filterDept;
        return matchesSearch && matchesDept;
    });

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                <div className="page-header">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="page-title">Employee Management</h1>
                            <p className="page-subtitle">Manage your workforce and employee records</p>
                        </div>
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className={showForm ? 'btn-secondary' : 'btn-primary'}
                        >
                            {showForm ? '✕ Cancel' : '+ Add Employee'}
                        </button>
                    </div>
                </div>

                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Add New Employee</h2>
                        </div>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Full Name</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Email</label>
                                <input
                                    type="email"
                                    className="input-field"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Phone</label>
                                <input
                                    type="tel"
                                    className="input-field"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Department</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Position</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.position}
                                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Hire Date</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={formData.hire_date}
                                    onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Salary</label>
                                <input
                                    type="number"
                                    className="input-field"
                                    value={formData.salary}
                                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Create Employee
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Action Bar */}
                <div className="action-bar mb-6">
                    <div className="flex items-center space-x-4 flex-1">
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            className="input-field flex-1 max-w-md"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <select
                            className="input-field w-48"
                            value={filterDept}
                            onChange={(e) => setFilterDept(e.target.value)}
                        >
                            <option value="">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>
                    <div className="text-sm text-gray-600">
                        Showing {filteredEmployees.length} of {employees.length} employees
                    </div>
                </div>

                {/* Employee Table */}
                <div className="table-container">
                    <table className="table">
                        <thead className="table-header">
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Position</th>
                                <th>Salary</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEmployees.map((employee) => (
                                <tr key={employee.id} className="table-row">
                                    <td>{employee.full_name}</td>
                                    <td>{employee.email}</td>
                                    <td>{employee.department}</td>
                                    <td>{employee.position}</td>
                                    <td>${employee.salary.toLocaleString()}</td>
                                    <td>
                                        <span className={employee.is_active ? 'badge badge-success' : 'badge badge-gray'}>
                                            {employee.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            onClick={() => handleDelete(employee.id)}
                                            className="btn-danger text-sm py-1 px-3"
                                            disabled={!employee.is_active}
                                        >
                                            Deactivate
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredEmployees.length === 0 && (
                        <p className="text-center text-gray-500 py-8">No employees found</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Employees;
