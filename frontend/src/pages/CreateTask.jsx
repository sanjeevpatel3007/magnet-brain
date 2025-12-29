import React, { useState, useEffect } from 'react';
import NeumorphicCard from '../components/NeumorphicCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X } from 'lucide-react';

const CreateTask = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
        assignedTo: [] // Now an array of IDs
    });

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchUsers();
        } else {
            // For normal users, auto-assign to self
            setFormData(prev => ({ ...prev, assignedTo: [user?._id] }));
        }
    }, [user]);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAssigneeChange = (e) => {
        const selectedId = e.target.value;
        if (selectedId && !formData.assignedTo.includes(selectedId)) {
            setFormData(prev => ({
                ...prev,
                assignedTo: [...prev.assignedTo, selectedId]
            }));
        }
    };

    const removeAssignee = (idToRemove) => {
        setFormData(prev => ({
            ...prev,
            assignedTo: prev.assignedTo.filter(id => id !== idToRemove)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tasks', formData);
            navigate('/tasks');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create task');
        }
    };

    // If not admin, we skip the users fetch but we still render form.
    // However, if we want to restrict task creation solely to simple "My Tasks" logic, 
    // the user provided rule implies normal users CAN create tasks but only assign to self.

    return (
        <div className="max-w-2xl mx-auto py-6">
            <NeumorphicCard className="p-8">
                <h1 className="text-2xl font-bold mb-6 text-indigo-500">Create New Task</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Title</label>
                        <Input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Task title"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            className="neumorphism-input w-full px-4 py-3 text-sm min-h-[100px] bg-transparent"
                            placeholder="Task description"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium mb-2 pl-1">Due Date</label>
                            <Input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2 pl-1">Priority</label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="neumorphism-input w-full px-4 py-3 text-sm bg-transparent"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    {user?.role === 'admin' && (
                        <div>
                            <label className="block text-sm font-medium mb-2 pl-1">Assign To</label>
                            <div className="flex gap-2 flex-wrap mb-2 min-h-[32px]">
                                {formData.assignedTo.map(id => {
                                    const u = users.find(user => user._id === id);
                                    return (
                                        <div key={id} className="flex items-center gap-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold">
                                            {u?.username || 'Loading...'}
                                            <button type="button" onClick={() => removeAssignee(id)} className="hover:text-red-500">
                                                <X size={12} />
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                            <select
                                onChange={handleAssigneeChange}
                                className="neumorphism-input w-full px-4 py-3 text-sm bg-transparent"
                                value=""
                            >
                                <option value="" disabled>Select User</option>
                                {users.map(u => (
                                    <option key={u._id} value={u._id} disabled={formData.assignedTo.includes(u._id)}>
                                        {u.username} ({u.email})
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-400 mt-1 pl-1">Select multiple users to assign them.</p>
                        </div>
                    )}

                    <div className="flex justify-end gap-4 pt-4">
                        <Button type="button" onClick={() => navigate('/tasks')} className="text-gray-500">
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-indigo-500 text-white min-w-[120px]">
                            Create Task
                        </Button>
                    </div>
                </form>
            </NeumorphicCard>
        </div>
    );
};

export default CreateTask;
