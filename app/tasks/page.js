"use client"
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Footer from '@/components/footer'
import Header from '@/components/header'
import { tasksAPI, tokenAPI } from '@/lib/api'

export default function TasksPage() {
    const router = useRouter();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'PENDING',
        dueDate: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [user, setUser] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [editFormData, setEditFormData] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM',
        status: 'PENDING',
        dueDate: ''
    });
    const [editSubmitting, setEditSubmitting] = useState(false);

    useEffect(() => {
        const token = tokenAPI.getToken();
        const userData = tokenAPI.getUser();

        if (!token) {
            router.push('/login');
            return;
        }

        setUser(userData);
        loadTasks(token);
    }, []);

    const loadTasks = async (token) => {
        try {
            setLoading(true);
            setError('');
            const data = await tasksAPI.getTasks(token);
            setTasks(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditFormData({
            ...editFormData,
            [name]: value
        });
    };

    const openEditModal = (task) => {
        setEditingId(task.id);
        setEditFormData({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : ''
        });
    };

    const closeEditModal = () => {
        setEditingId(null);
        setEditFormData({
            title: '',
            description: '',
            priority: 'MEDIUM',
            status: 'PENDING',
            dueDate: ''
        });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!editFormData.title.trim()) {
            setError('Task title is required');
            return;
        }

        setEditSubmitting(true);
        setError('');

        try {
            const token = tokenAPI.getToken();
            const updatePayload = {
                title: editFormData.title,
                description: editFormData.description,
                priority: editFormData.priority,
                status: editFormData.status,
                dueDate: editFormData.dueDate || null
            };
            const updatedTask = await tasksAPI.updateTask(token, editingId, updatePayload);
            setTasks(tasks.map(t => t.id === editingId ? updatedTask : t));
            closeEditModal();
        } catch (err) {
            setError(err.message);
        } finally {
            setEditSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            setError('Task title is required');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const token = tokenAPI.getToken();
            const taskPayload = {
                title: formData.title,
                description: formData.description,
                priority: formData.priority,
                status: formData.status,
                dueDate: formData.dueDate || null
            };
            const newTask = await tasksAPI.createTask(token, taskPayload);
            setTasks([newTask, ...tasks]);
            setFormData({ title: '', description: '', priority: 'MEDIUM', status: 'PENDING', dueDate: '' });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (taskId) => {
        if (!confirm('Are you sure you want to delete this task?')) return;

        try {
            const token = tokenAPI.getToken();
            await tasksAPI.deleteTask(token, taskId);
            setTasks(tasks.filter(t => t.id !== taskId));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            const token = tokenAPI.getToken();
            const updatedTask = await tasksAPI.updateTask(token, taskId, { status: newStatus });
            setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
        } catch (err) {
            setError(err.message);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return { bg: '#2d5a2d', text: '#52d273', label: 'Pending' };
            case 'IN_PROGRESS': return { bg: '#2d4a5e', text: '#5b9eeb', label: 'In Progress' };
            case 'COMPLETED': return { bg: '#2d5a2d', text: '#52d273', label: 'Completed' };
            case 'ARCHIVED': return { bg: '#3a4458', text: '#a8aec4', label: 'Archived' };
            default: return { bg: '#3a4458', text: '#a8aec4', label: status };
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'LOW': return { bg: '#2d5a2d', text: '#52d273' };
            case 'MEDIUM': return { bg: '#8d5a1f', text: '#ffa94d' };
            case 'HIGH': return { bg: '#8d4a2d', text: '#ff9966' };
            case 'URGENT': return { bg: '#8d3535', text: '#ff6b6b' };
            default: return { bg: '#3a4458', text: '#a8aec4' };
        }
    };

    if (loading) {
        return (
            <>
                <Header />
                <main className="flex justify-center items-center min-h-[calc(100vh-140px)]">
                    <p className="text-[#a8aec4] text-lg">Loading tasks...</p>
                </main>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Header />

            <main className="bg-[#0a0e27] flex-1">
                <div className="w-full max-w-7xl mx-auto py-8 px-6">
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <h2 className="text-4xl font-bold text-[#f5f7fa] mb-2">My Tasks</h2>
                            {user && <p className="text-[#a8aec4]">Welcome back, <span className="text-[#4a90e2] font-medium">{user.username}</span></p>}
                        </div>
                    </div>

                    {error && (
                        <div className="bg-[#8d3535] border border-[#ff6b6b] text-[#ffb3b3] px-5 py-3 rounded-lg mb-8 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="bg-[#141829] border border-[#242f48] rounded-lg p-8 mb-12">
                        <h3 className="text-2xl font-bold text-[#f5f7fa] mb-6">Add New Task</h3>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-[#f5f7fa] mb-2">Task Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    required
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Enter task title"
                                    disabled={submitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-[#f5f7fa] mb-2">Description</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter task description (optional)"
                                    disabled={submitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition resize-none"
                                    rows="3"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label htmlFor="priority" className="block text-sm font-medium text-[#f5f7fa] mb-2">Priority</label>
                                    <select
                                        id="priority"
                                        name="priority"
                                        value={formData.priority}
                                        onChange={handleChange}
                                        disabled={submitting}
                                        className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="URGENT">Urgent</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="status" className="block text-sm font-medium text-[#f5f7fa] mb-2">Status</label>
                                    <select
                                        id="status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        disabled={submitting}
                                        className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                    >
                                        <option value="PENDING">Pending</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="COMPLETED">Completed</option>
                                        <option value="ARCHIVED">Archived</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="dueDate" className="block text-sm font-medium text-[#f5f7fa] mb-2">Due Date</label>
                                    <input
                                        type="date"
                                        id="dueDate"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleChange}
                                        disabled={submitting}
                                        className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-[#4a90e2] hover:bg-[#3a75c4] text-white font-medium py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? 'Adding...' : 'Add Task'}
                            </button>
                        </form>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="text-center py-16 bg-[#141829] border border-[#242f48] rounded-lg">
                            <p className="text-[#a8aec4] text-lg">No tasks yet. Create your first task above!</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {tasks.map((task) => {
                                const statusColor = getStatusColor(task.status);
                                const priorityColor = getPriorityColor(task.priority);
                                return (
                                    <div key={task.id} className="bg-[#141829] border border-[#242f48] rounded-lg p-6 hover:border-[#4a90e2] transition">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-[#f5f7fa]">{task.title}</h3>
                                                {task.description && (
                                                    <p className="text-[#a8aec4] mt-2 max-w-30 md:max-w-100 truncate">{task.description}</p>
                                                )}
                                            </div>
                                            <div className="ml-4 flex flex-col md:flex-row gap-2">
                                                <button
                                                    onClick={() => openEditModal(task)}
                                                    className="bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-4 py-1 rounded-lg text-sm font-medium transition"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(task.id)}
                                                    className="bg-[#8d3535] hover:bg-[#7a2d2d] text-white px-4 py-1 rounded-lg text-sm font-medium transition"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mb-5">
                                            <span
                                                style={{
                                                    backgroundColor: statusColor.bg,
                                                    color: statusColor.text
                                                }}
                                                className="px-3 py-1 rounded-lg text-sm font-medium"
                                            >
                                                {statusColor.label}
                                            </span>
                                            <span
                                                style={{
                                                    backgroundColor: priorityColor.bg,
                                                    color: priorityColor.text
                                                }}
                                                className="px-3 py-1 rounded-lg text-sm font-medium"
                                            >
                                                {task.priority} Priority
                                            </span>
                                            {task.dueDate && (
                                                <span className="bg-[#2d4a5e] text-[#5b9eeb] px-3 py-1 rounded-lg text-sm font-medium">
                                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>

                                        <div className="mb-4">
                                            <label htmlFor={`status-${task.id}`} className="block text-xs font-medium text-[#a8aec4] mb-2">Quick Update Status</label>
                                            <select
                                                id={`status-${task.id}`}
                                                value={task.status}
                                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                className="bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-3 py-1 rounded-lg text-sm focus:outline-none focus:border-[#4a90e2] transition"
                                            >
                                                <option value="PENDING">Pending</option>
                                                <option value="IN_PROGRESS">In Progress</option>
                                                <option value="COMPLETED">Completed</option>
                                                <option value="ARCHIVED">Archived</option>
                                            </select>
                                        </div>

                                        <div className="text-xs text-[#7a8096]">
                                            Created: {new Date(task.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>

            {editingId !== null && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
                    <div className="bg-[#141829] border border-[#242f48] rounded-lg p-8 w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold text-[#f5f7fa] mb-6">Edit Task</h3>

                        <form onSubmit={handleEditSubmit} className="space-y-5">
                            <div>
                                <label htmlFor="edit-title" className="block text-sm font-medium text-[#f5f7fa] mb-2">Task Title</label>
                                <input
                                    type="text"
                                    id="edit-title"
                                    name="title"
                                    required
                                    value={editFormData.title}
                                    onChange={handleEditChange}
                                    placeholder="Enter task title"
                                    disabled={editSubmitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition"
                                />
                            </div>

                            <div>
                                <label htmlFor="edit-description" className="block text-sm font-medium text-[#f5f7fa] mb-2">Description</label>
                                <textarea
                                    id="edit-description"
                                    name="description"
                                    value={editFormData.description}
                                    onChange={handleEditChange}
                                    placeholder="Enter task description (optional)"
                                    disabled={editSubmitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition resize-none"
                                    rows="3"
                                />
                            </div>

                            <div>
                                <label htmlFor="edit-priority" className="block text-sm font-medium text-[#f5f7fa] mb-2">Priority</label>
                                <select
                                    id="edit-priority"
                                    name="priority"
                                    value={editFormData.priority}
                                    onChange={handleEditChange}
                                    disabled={editSubmitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                >
                                    <option value="LOW">Low</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HIGH">High</option>
                                    <option value="URGENT">Urgent</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="edit-status" className="block text-sm font-medium text-[#f5f7fa] mb-2">Status</label>
                                <select
                                    id="edit-status"
                                    name="status"
                                    value={editFormData.status}
                                    onChange={handleEditChange}
                                    disabled={editSubmitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="ARCHIVED">Archived</option>
                                </select>
                            </div>

                            <div>
                                <label htmlFor="edit-dueDate" className="block text-sm font-medium text-[#f5f7fa] mb-2">Due Date</label>
                                <input
                                    type="date"
                                    id="edit-dueDate"
                                    name="dueDate"
                                    value={editFormData.dueDate}
                                    onChange={handleEditChange}
                                    disabled={editSubmitting}
                                    className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] transition"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={editSubmitting}
                                    className="flex-1 bg-[#4a90e2] hover:bg-[#3a75c4] text-white font-medium py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {editSubmitting ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    disabled={editSubmitting}
                                    className="flex-1 bg-[#3a4458] hover:bg-[#4a5568] text-[#a8aec4] font-medium py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <Footer />
        </>
    );
}

    