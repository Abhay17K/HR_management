import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: '📊' },
        { path: '/employees', label: 'Employees', icon: '👥' },
        { path: '/attendance', label: 'Attendance', icon: '📅' },
        { path: '/payroll', label: 'Payroll', icon: '💰' },
        { path: '/legal', label: 'Legal', icon: '📄' },
        { path: '/learning', label: 'Learning & Development', icon: '📚' },
    ];

    return (
        <div className="ribbon shadow-ribbon">
            {/* Top Bar */}
            <div className="bg-blue-700 text-white px-6 py-2">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <span className="text-xl font-semibold">🏢 HR Management System</span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                        <span>Welcome, Admin</span>
                        <button className="hover:text-blue-200 transition-colors">Settings</button>
                        <button className="hover:text-blue-200 transition-colors">Logout</button>
                    </div>
                </div>
            </div>

            {/* Ribbon Tabs */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto flex items-center">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={
                                location.pathname === item.path
                                    ? 'ribbon-tab-active'
                                    : 'ribbon-tab'
                            }
                        >
                            <span className="mr-2">{item.icon}</span>
                            {item.label}
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Navbar;
