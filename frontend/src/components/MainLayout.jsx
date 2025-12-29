import React from 'react';
import Sidebar from './Sidebar';
import { Outlet } from 'react-router-dom';

const MainLayout = () => {
    return (
        <div className="flex min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] transition-colors duration-300">
            <Sidebar />
            <main className="flex-1 ml-64 p-6 sm:p-8 lg:p-10 transition-all">
                <div className="max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
