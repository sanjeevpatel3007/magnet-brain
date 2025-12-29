import React from 'react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { Button } from './ui/button';
import { LogOut, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="neumorphism mb-6 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <Link to="/" className="text-xl font-bold tracking-tight text-indigo-500">
                    TaskManager
                </Link>
            </div>

            <div className="flex items-center gap-4">
                {user && (
                    <div className="hidden md:flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <User size={16} />
                        <span>{user.username} ({user.role})</span>
                    </div>
                )}

                <ThemeToggle />

                {user && (
                    <Button onClick={logout} className="rounded-full w-10 h-10 p-2" title="Logout">
                        <LogOut size={18} />
                    </Button>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
