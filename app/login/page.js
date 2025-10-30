"use client"
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authAPI, tokenAPI } from '@/lib/api';
import Header from '@/components/header'
import Footer from '@/components/footer'

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await authAPI.login(formData.email, formData.password);
            tokenAPI.saveToken(data.token);
            tokenAPI.saveUser(data.user);
            router.push('/tasks');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header />

            <main className="flex flex-col justify-center items-center min-h-[calc(100vh-140px)] bg-[#0a0e27] py-12 px-6">
                <div className="w-full max-w-md">
                    <div className="mb-8 text-center">
                        <h2 className="text-4xl font-bold text-[#f5f7fa]">Login</h2>
                        <p className="text-[#a8aec4] mt-2">Sign in to your account</p>
                    </div>

                    {error && (
                        <div className="bg-[#8d3535] border border-[#ff6b6b] text-[#ffb3b3] px-4 py-3 rounded-lg mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form className="bg-[#141829] border border-[#242f48] rounded-lg px-6 pt-6 pb-8" onSubmit={handleSubmit}>
                        <div className="mb-5">
                            <label htmlFor="email" className="block text-sm font-medium text-[#f5f7fa] mb-2">Email</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                disabled={loading}
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition"
                            />
                        </div>

                        <div className="mb-6">
                            <label htmlFor="password" className="block text-sm font-medium text-[#f5f7fa] mb-2">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                required
                                disabled={loading}
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                minLength="8"
                                className="w-full bg-[#1e2442] border border-[#242f48] text-[#f5f7fa] px-4 py-2 rounded-lg focus:outline-none focus:border-[#4a90e2] placeholder-[#7a8096] transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#4a90e2] hover:bg-[#3a75c4] text-white font-medium py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-[#a8aec4] mt-6">
                        Don't have an account?{' '}
                        <Link href="/signup" className="text-[#4a90e2] hover:text-[#5b9eeb] font-medium transition">
                            Create one
                        </Link>
                    </p>
                </div>
            </main>

            <Footer />
        </>
    );
}