import React, { useEffect, useState } from 'react';
import NeumorphicCard from '../components/NeumorphicCard';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Activity, CheckCircle, Clock, AlertTriangle, List } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const StatCard = ({ title, count, icon: Icon, color }) => (
    <NeumorphicCard className="flex flex-col items-center justify-center p-6 text-center">
        <div className={`p-4 rounded-full neumorphism mb-3 ${color}`}>
            <Icon size={24} className="text-gray-700 dark:text-gray-200" />
        </div>
        <h3 className="text-3xl font-bold mb-1 text-gray-800 dark:text-gray-100">{count}</h3>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
    </NeumorphicCard>
);

const Dashboard = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        completed: 0,
        pending: 0,
        highPriority: 0
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const { data } = await api.get('/tasks?limit=1000');
            const allTasks = data.tasks || [];
            setTasks(allTasks);

            setStats({
                total: data.totalTasks || 0,
                completed: allTasks.filter(t => t.status === 'completed').length,
                pending: allTasks.filter(t => t.status === 'pending').length,
                highPriority: allTasks.filter(t => t.priority === 'high').length,
            });
        } catch (error) {
            console.error("Failed to fetch dashboard stats", error);
        }
    };

    // Prepare Data for Charts
    const priorityData = [
        { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, fill: '#10B981' }, // Green
        { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, fill: '#F59E0B' }, // Yellow
        { name: 'High', value: tasks.filter(t => t.priority === 'high').length, fill: '#EF4444' }, // Red
    ];

    const statusData = [
        { name: 'Pending', value: tasks.filter(t => t.status === 'pending').length },
        { name: 'In Progress', value: tasks.filter(t => t.status === 'in_progress').length },
        { name: 'Completed', value: tasks.filter(t => t.status === 'completed').length },
    ];
    const COLORS = ['#F59E0B', '#3B82F6', '#10B981']; // Yellow, Blue, Green

    return (
        <div className="space-y-8 pb-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Dashboard</h1>
                    <p className="text-gray-500">Welcome back, {user?.username}!</p>
                </div>
                {user?.role === 'admin' && (
                    <Link to="/tasks/new">
                        <Button className="bg-indigo-500 text-white hover:bg-indigo-600">
                            + Create Task
                        </Button>
                    </Link>
                )}
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Tasks" count={stats.total} icon={List} color="text-indigo-500 bg-indigo-50 dark:bg-transparent" />
                <StatCard title="Completed" count={stats.completed} icon={CheckCircle} color="text-green-500 bg-green-50 dark:bg-transparent" />
                <StatCard title="Pending" count={stats.pending} icon={Clock} color="text-yellow-500 bg-yellow-50 dark:bg-transparent" />
                <StatCard title="High Priority" count={stats.highPriority} icon={AlertTriangle} color="text-red-500 bg-red-50 dark:bg-transparent" />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                {/* Bar Chart: By Priority */}
                <NeumorphicCard className="p-6 flex flex-col items-center">
                    <h3 className="text-lg font-bold mb-6 text-gray-700 dark:text-gray-200 self-start">Tasks by Priority</h3>
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={priorityData}>
                                <XAxis
                                    dataKey="name"
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </NeumorphicCard>

                {/* Pie Chart: By Status */}
                <NeumorphicCard className="p-6 flex flex-col items-center">
                    <h3 className="text-lg font-bold mb-6 text-gray-700 dark:text-gray-200 self-start">Tasks by Status</h3>
                    <div className="w-full h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none' }} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </NeumorphicCard>
            </div>
        </div>
    );
};

export default Dashboard;
