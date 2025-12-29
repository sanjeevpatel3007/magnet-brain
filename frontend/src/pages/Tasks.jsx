import React, { useEffect, useState } from 'react';
import NeumorphicCard from '../components/NeumorphicCard';
import api from '../services/api';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { BadgeCheck, Clock, Activity, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import TaskDetails from './TaskDetails';

const PriorityBadge = ({ priority }) => {
    const colors = {
        low: 'text-green-500',
        medium: 'text-yellow-500',
        high: 'text-red-500',
    };
    return <span className={cn("text-xs font-bold uppercase tracking-wider", colors[priority])}>{priority}</span>;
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTasks();
    }, []); // Fetch all tasks initially (or handle pagination if list is too long)

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/tasks?limit=50`); // Fetch more for the list
            setTasks(data.tasks);
        } catch (error) {
            console.error("Failed to fetch tasks", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-[calc(100vh-6rem)] gap-6">
            {/* Task List (Left Side) */}
            <div className={`flex-1 flex flex-col min-w-[320px] ${selectedTaskId ? 'hidden lg:flex max-w-sm' : ''}`}>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-700 dark:text-gray-200">Tasks</h1>
                    {/* Only show create if not selected or mobile? Keep simple */}
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4">
                    {loading ? (
                        <div className="text-center py-10 opacity-50">Loading...</div>
                    ) : tasks.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">No tasks found.</div>
                    ) : (
                        tasks.map((task) => (
                            <div
                                key={task._id}
                                onClick={() => navigate(`/tasks/${task._id}`)}
                                className="cursor-pointer"
                            >
                                <NeumorphicCard
                                    className={`
                                        p-4 transition-all hover:translate-x-1 duration-200
                                        ${selectedTaskId === task._id ? 'border-l-4 border-indigo-500 active-card' : ''}
                                    `}
                                    inset={selectedTaskId === task._id}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className={`font-bold text-sm line-clamp-1 ${selectedTaskId === task._id ? 'text-indigo-500' : ''}`}>
                                            {task.title}
                                        </h3>
                                        {/* Optional: Priority dot */}
                                        <div className={`w-2 h-2 rounded-full ${task.priority === 'high' ? 'bg-red-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                                    </div>
                                    <div className="flex items-center justify-between mt-3">
                                        <StatusBadge status={task.status} />
                                        <span className="text-[10px] text-gray-400">{new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                </NeumorphicCard>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Task Details (Right Side) */}
            <div className={`flex-[2] transition-all duration-300 ${!selectedTaskId ? 'hidden lg:flex lg:items-center lg:justify-center' : ''}`}>
                {selectedTaskId ? (
                    <TaskDetails key={selectedTaskId} />
                ) : (
                    <div className="text-center text-gray-400 opacity-50 flex flex-col items-center">
                        <Activity size={48} className="mb-4" />
                        <p className="text-lg">Select a task to view details</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Tasks;
