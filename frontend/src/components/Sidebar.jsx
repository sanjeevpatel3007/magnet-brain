import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ListTodo, LogOut, Sun, Moon, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from 'next-themes';
import NeumorphicCard from './NeumorphicCard';

const Sidebar = () => {
    const { logout, user } = useAuth();
    const { theme, setTheme } = useTheme();

    return (
        <aside className="w-64 flex-shrink-0 flex flex-col h-screen fixed top-0 left-0 pt-6 pb-6 pl-6 z-10">
            <NeumorphicCard className="flex flex-col h-full rounded-2xl p-4 gap-6">
                <div className="flex items-center gap-3 px-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
                        TM
                    </div>
                    <span className="font-bold text-lg tracking-tight">TaskManager</span>
                </div>

                <nav className="flex-1 flex flex-col gap-2">
                    <NavLink
                        to="/"
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                            ${isActive ? 'neumorphism-inset text-indigo-500' : 'hover:bg-black/5 dark:hover:bg-white/5'}
                        `}
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/tasks"
                        end
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                            ${isActive ? 'neumorphism-inset text-indigo-500' : 'hover:bg-black/5 dark:hover:bg-white/5'}
                        `}
                    >
                        <ListTodo size={20} />
                        Tasks
                    </NavLink>

                    {user?.role === 'admin' && (
                        <NavLink
                            to="/tasks/new"
                            className={({ isActive }) => `
                                flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm
                                ${isActive ? 'neumorphism-inset text-indigo-500' : 'hover:bg-black/5 dark:hover:bg-white/5'}
                            `}
                        >
                            <Plus size={20} />
                            Create Task
                        </NavLink>
                    )}
                </nav>

                <div className="flex flex-col gap-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                    <div className="flex items-center justify-between px-2">
                        <span className="text-xs text-gray-500 font-medium">Theme</span>
                        <Button
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="w-8 h-8 p-0 rounded-full flex items-center justify-center"
                        >
                            {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                        </Button>
                    </div>

                    <div className="flex items-center justify-between px-2">
                        <div className="flex flex-col">
                            <span className="text-sm font-bold truncate max-w-[120px]">{user?.username}</span>
                            <span className="text-xs text-gray-400 capitalize">{user?.role}</span>
                        </div>
                        <Button onClick={logout} className="w-8 h-8 p-0 rounded-full flex items-center justify-center text-red-500">
                            <LogOut size={16} />
                        </Button>
                    </div>
                </div>
            </NeumorphicCard>
        </aside>
    );
};

export default Sidebar;
