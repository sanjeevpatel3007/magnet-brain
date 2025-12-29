import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import NeumorphicCard from '../components/NeumorphicCard';
import api from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useAuth } from '../context/AuthContext';
import { Trash2, Save, Send, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const TaskDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [task, setTask] = useState(null);
    const [status, setStatus] = useState('');
    const [priority, setPriority] = useState('');
    const [commentText, setCommentText] = useState('');
    const [loading, setLoading] = useState(true);
    const commentsEndRef = useRef(null);

    useEffect(() => {
        if (id) fetchTask();
    }, [id]);

    const fetchTask = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/tasks/${id}`);
            setTask(data);
            setStatus(data.status);
            setPriority(data.priority);
        } catch (error) {
            console.error("Failed to fetch task", error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        try {
            await api.patch(`/tasks/${id}/status`, { status });
            fetchTask();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const handlePriorityUpdate = async () => {
        try {
            await api.patch(`/tasks/${id}/priority`, { priority });
            fetchTask();
        } catch (error) {
            alert('Failed to update priority');
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await api.delete(`/tasks/${id}`);
                navigate('/tasks');
            } catch (error) {
                alert('Failed to delete task');
            }
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        try {
            const { data } = await api.post(`/tasks/${id}/comments`, { text: commentText });
            setTask(data); // Update task with new comments
            setCommentText('');
            commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            alert('Failed to add comment');
        }
    };

    if (loading) return <div className="flex items-center justify-center h-full text-gray-400">Loading details...</div>;
    if (!task) return <div className="flex items-center justify-center h-full text-gray-400">Select a task to view details</div>;

    const isAdmin = user?.role === 'admin';

    // Handle single or array assignedTo for compatibility
    const assignees = Array.isArray(task.assignedTo) ? task.assignedTo : (task.assignedTo ? [task.assignedTo] : []);

    return (
        <NeumorphicCard className="h-full flex flex-col p-0 overflow-hidden rounded-2xl">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-black/5 dark:bg-white/5">
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{task.title}</h2>
                        <span className="text-xs text-gray-500">Created by {task.createdBy?.username} on {new Date(task.createdAt).toLocaleDateString()}</span>
                    </div>
                    {isAdmin && (
                        <Button onClick={handleDelete} className="text-red-500 hover:text-red-700 p-2 h-auto">
                            <Trash2 size={18} />
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap gap-4 mt-4">
                    {/* Status & Priority Selectors */}
                    <div className="flex items-center gap-2">
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            onBlur={handleStatusUpdate}
                            className={cn(
                                "neumorphism-input px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg outline-none cursor-pointer",
                                status === 'completed' ? 'text-green-500' : status === 'in_progress' ? 'text-blue-500' : 'text-yellow-500'
                            )}
                        >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    {isAdmin && (
                        <div className="flex items-center gap-2">
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                onBlur={handlePriorityUpdate}
                                className={cn(
                                    "neumorphism-input px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg outline-none cursor-pointer",
                                    priority === 'high' ? 'text-red-500' : priority === 'medium' ? 'text-yellow-500' : 'text-green-500'
                                )}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    )}
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Description */}
                <div>
                    <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Description</h3>
                    <div className="p-4 rounded-xl neumorphism-inset bg-transparent text-sm leading-relaxed whitespace-pre-wrap">
                        {task.description || 'No description provided.'}
                    </div>
                </div>

                {/* Meta Info Grid */}
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Due Date</h3>
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <span className={new Date(task.dueDate) < new Date() && status !== 'completed' ? 'text-red-500' : ''}>
                                {task.dueDate ? new Date(task.dueDate).toDateString() : 'No due date'}
                            </span>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Assignees</h3>
                        <div className="flex flex-wrap gap-2">
                            {assignees.length > 0 ? assignees.map((u, i) => (
                                <div key={i} className="flex items-center gap-1.5 px-3 py-1 rounded-full neumorphism text-xs font-medium">
                                    <User size={12} />
                                    {u.username}
                                </div>
                            )) : <span className="text-sm text-gray-400">Unassigned</span>}
                        </div>
                    </div>
                </div>

                {/* Comments Section */}
                <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-xs font-bold uppercase text-gray-400 mb-4">Activity & Comments</h3>

                    <div className="space-y-4 mb-4">
                        {task.comments?.length === 0 && <p className="text-sm text-gray-400 italic">No comments yet.</p>}
                        {task.comments?.map((comment, index) => (
                            <div key={index} className="flex gap-3 text-sm">
                                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                                    {comment.user?.username?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div>
                                    <div className="flex items-baseline gap-2">
                                        <span className="font-bold text-gray-700 dark:text-gray-200">{comment.user?.username}</span>
                                        <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleString()}</span>
                                    </div>
                                    <p className="text-gray-600 dark:text-gray-300 mt-1">{comment.text}</p>
                                </div>
                            </div>
                        ))}
                        <div ref={commentsEndRef} />
                    </div>

                    <form onSubmit={handleAddComment} className="flex gap-3">
                        <Input
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1"
                        />
                        <Button type="submit" disabled={!commentText.trim()} className="px-4">
                            <Send size={16} />
                        </Button>
                    </form>
                </div>
            </div>
        </NeumorphicCard>
    );
};

export default TaskDetails;
