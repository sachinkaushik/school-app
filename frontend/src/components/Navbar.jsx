import { Link, useLocation } from 'react-router-dom';
import { GraduationCap, Users, UserCheck, Settings, Mail } from 'lucide-react';

function Navbar() {
  const location = useLocation();

  const links = [
    { path: '/', label: 'Home', icon: GraduationCap },
    { path: '/students', label: 'Students', icon: Users },
    { path: '/teachers', label: 'Teachers', icon: UserCheck },
    { path: '/contact', label: 'Contact Us', icon: Mail },
    { path: '/admin', label: 'Admin', icon: Settings },
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-700 to-indigo-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <img src="/india.jpg" alt="India" className="h-8 w-8 rounded-full object-cover" />
            <GraduationCap className="h-8 w-8 text-yellow-300" />
            <span className="text-white text-xl font-bold">Prathmik Vidyalaya</span>
          </Link>
          <div className="flex items-center space-x-3">
            <div className="flex space-x-1">
              {links.map(({ path, label, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === path
                      ? 'bg-white/20 text-white'
                      : 'text-blue-100 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden md:inline">{label}</span>
                </Link>
              ))}
            </div>
            <img src="/up-seal.png" alt="UP Seal" className="h-10 w-10 rounded-full object-contain bg-white p-0.5" />
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
