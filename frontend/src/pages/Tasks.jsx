import React, { useEffect, useState } from 'react';
import NeumorphicCard from '../components/NeumorphicCard';
import api from '../services/api';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { BadgeCheck, Clock, Activity, Users, Filter, AlignLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import TaskDetails from './TaskDetails';

const FILTER_TABS = [
    { id: 'all', label: 'All Tasks' },
    { id: 'pending', label: 'Pending' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
    { id: 'high', label: 'High Priority' },
];

const PriorityBadge = ({ priority }) => {
    const colors = {
        low: 'text-green-500 bg-green-500/10',
        medium: 'text-yellow-500 bg-yellow-500/10',
        high: 'text-red-500 bg-red-500/10',
    };
    return (
        <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full", colors[priority] || colors.medium)}>
            {priority}
        </span>
    );
};

const StatusBadge = ({ status }) => {
    const statusMap = {
        pending: { label: 'Pending', icon: Clock, color: 'text-yellow-500' },
        in_progress: { label: 'In Progress', icon: Activity, color: 'text-blue-500' },
        completed: { label: 'Completed', icon: BadgeCheck, color: 'text-green-500' },
    };
    const { label, icon: Icon, color } = statusMap[status] || statusMap['pending'];

    return (
        <div className={cn("flex items-center gap-1 text-xs font-medium", color)}>
            <Icon size={12} />
            <span>{label}</span>
        </div>
    )
}

const Tasks = () => {
    const { id: selectedTaskId } = useParams();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [filteredTasks, setFilteredTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        applyFilter();
    }, [tasks, activeFilter]);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/tasks?limit=100`);
            setTasks(data.tasks);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilter = () => {
        if (activeFilter === 'all') {
            setFilteredTasks(tasks);
        } else if (activeFilter === 'high') {
            setFilteredTasks(tasks.filter(t => t.priority === 'high'));
        } else {
            setFilteredTasks(tasks.filter(t => t.status === activeFilter));
        }
    };

    return (
        <div className="flex h-[calc(100vh-6rem)] gap-6">
            {/* Task List (Left Side) - Updated Width logic */}
            <div className={`flex flex-col transition-all duration-300 ${selectedTaskId ? 'w-full lg:w-[380px] hidden lg:flex' : 'w-full'}`}>

                {/* Header & Filters */}
                <div className="mb-6 space-y-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                            Tasks <span className="text-sm font-normal text-gray-500 bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">{filteredTasks.length}</span>
                        </h1>
                    </div>

                    {/* Filter Tabs - Horizontal Scroll */}
                    <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-none">
                        {FILTER_TABS.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveFilter(tab.id)}
                                className={cn(
                                    "px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all",
                                    activeFilter === tab.id
                                        ? "neumorphism-inset text-indigo-500"
                                        : "neumorphism text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List Content */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
                    {loading ? (
                        <div className="text-center py-10 opacity-50">Loading tasks...</div>
                    ) : filteredTasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                            <Filter size={32} className="mb-2 opacity-20" />
                            <p>No tasks match this filter.</p>
                        </div>
                    ) : (
                        filteredTasks.map((task) => (
                            <div
                                key={task._id}
                                onClick={() => navigate(`/tasks/${task._id}`)}
                                className="cursor-pointer group"
                            >
                                <NeumorphicCard
                                    className={cn(
                                        "p-5 transition-all duration-200 hover:-translate-y-1",
                                        selectedTaskId === task._id ? 'border-l-4 border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10' : ''
                                    )}
                                    inset={selectedTaskId === task._id}
                                >
                                    {/* Top Row: Priority & Date */}
                                    <div className="flex justify-between items-start mb-2">
                                        <PriorityBadge priority={task.priority} />
                                        <span className="text-[10px] text-gray-400 font-medium">
                                            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </span>
                                    </div>

                                    {/* Title */}
                                    <h3 className={cn(
                                        "font-bold text-base mb-2 group-hover:text-indigo-500 transition-colors",
                                        selectedTaskId === task._id ? 'text-indigo-500' : 'text-gray-700 dark:text-gray-200'
                                    )}>
                                        {task.title}
                                    </h3>

                                    {/* Description Preview */}
                                    <p className="text-xs text-gray-500 line-clamp-1 mb-4">
                                        {task.description || "No description provided."}
                                    </p>

                                    {/* Bottom Row: Status & Assignees */}
                                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700/50">
                                        <StatusBadge status={task.status} />

                                        {/* Assignee Count */}
                                        <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-full">
                                            <Users size={10} />
                                            <span>
                                                {Array.isArray(task.assignedTo)
                                                    ? task.assignedTo.length
                                                    : (task.assignedTo ? 1 : 0)} Users
                                            </span>
                                        </div>
                                    </div>
                                </NeumorphicCard>
                            </div>
                        ))
                    )}

                    {/* Empty State spacer for scrolling */}
                    <div className="h-4"></div>
                </div>
            </div>

            {/* Task Details (Right Side) - Detail View */}
            <div className={`flex-[2] min-w-0 overflow-hidden transition-all duration-300 flex flex-col ${!selectedTaskId ? 'hidden' : 'flex'}`}>
                {selectedTaskId ? (
                    <TaskDetails key={selectedTaskId} />
                ) : (
                    <div className="h-full flex items-center justify-center text-center text-gray-400 opacity-40">
                        {/* Placeholder state for large screens handled by layout logic */}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Tasks;
