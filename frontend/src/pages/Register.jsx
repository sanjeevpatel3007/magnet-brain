import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import NeumorphicCard from '../components/NeumorphicCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

const Register = () => {
    const [role, setRole] = useState('user');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password, role);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[80vh]">
            <NeumorphicCard className="w-full max-w-md p-8">
                <h2 className="text-2xl font-bold text-center mb-6 text-indigo-500">Create Account</h2>
                {error && <div className="text-red-500 text-sm mb-4 text-center">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Username</label>
                        <Input
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Email</label>
                        <Input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Password</label>
                        <Input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {/* Simple role selection for demo purposes */}
                    <div>
                        <label className="block text-sm font-medium mb-2 pl-1">Role</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="neumorphism-input w-full px-4 py-3 text-sm bg-transparent"
                        >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <Button type="submit" className="w-full py-3 text-base text-indigo-500">
                        Sign Up
                    </Button>
                </form>
                <div className="mt-6 text-center text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-500 hover:underline">
                        Login here
                    </Link>
                </div>
            </NeumorphicCard>
        </div>
    );
};

export default Register;
