"use client"
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { tokenAPI } from '@/lib/api'
import { useRouter } from 'next/navigation'

function Header() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const token = tokenAPI.getToken();
        const userData = tokenAPI.getUser();
        
        if (token && userData) {
            setIsAuthenticated(true);
            setUser(userData);
        } else {
            setIsAuthenticated(false);
        }
    }, []);

    const handleLogout = () => {
        tokenAPI.removeToken();
        setIsAuthenticated(false);
        setUser(null);
        setMobileMenuOpen(false);
        router.push('/');
    };

    return (
        <header className="bg-[#141829] border-b border-[#242f48]">
            <div className="w-full flex flex-row justify-between items-center mx-auto py-4 px-6 max-w-7xl">
                <Link href="/">
                    <h1 className="text-3xl font-bold text-[#f5f7fa] cursor-pointer tracking-tight">PrimeTrade</h1>
                </Link>

                <Link href="/tasks" className="hidden md:block">
                    <button className="text-[#4a90e2] hover:text-[#5b9eeb] font-medium underline text-lg cursor-pointer transition">My Tasks</button>
                </Link>

                <div className="hidden md:flex flex-row justify-between gap-4">
                    {isAuthenticated ? (
                        <>
                            <span className="text-[#a8aec4] font-medium py-2 px-4">
                                Welcome back, {user?.username.toUpperCase()}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="bg-[#8d3535] hover:bg-[#7a2d2d] text-white px-5 py-2 rounded-lg cursor-pointer font-medium transition"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/signup">
                                <button className="bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-5 py-2 rounded-lg cursor-pointer font-medium transition">Sign Up</button>
                            </Link>
                            <Link href="/login">
                                <button className="bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-5 py-2 rounded-lg cursor-pointer font-medium transition">Log In</button>
                            </Link>
                        </>
                    )}
                </div>

                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden flex flex-col gap-1.5 w-8 h-8 justify-center items-center hover:opacity-80 transition"
                >
                    <span className={`w-6 h-0.5 bg-[#4a90e2] transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
                    <span className={`w-6 h-0.5 bg-[#4a90e2] transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}></span>
                    <span className={`w-6 h-0.5 bg-[#4a90e2] transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden bg-[#0a0e27] border-t border-[#242f48] px-6 py-4 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex flex-col gap-3">
                        <Link href="/tasks" onClick={() => setMobileMenuOpen(false)}>
                            <button className="w-full text-left text-[#4a90e2] hover:text-[#5b9eeb] font-medium py-2 px-3 rounded-lg hover:bg-[#141829] transition">
                                My Tasks
                            </button>
                        </Link>

                        {isAuthenticated ? (
                            <>
                                <div className="py-2 px-3 text-[#a8aec4] font-medium border-t border-[#242f48] mt-2 pt-4">
                                    Welcome back, {user?.username.toUpperCase()}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full bg-[#8d3535] hover:bg-[#7a2d2d] text-white px-4 py-2 rounded-lg font-medium transition"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                                    <button className="w-full bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-4 py-2 rounded-lg font-medium transition">
                                        Sign Up
                                    </button>
                                </Link>
                                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                                    <button className="w-full bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-4 py-2 rounded-lg font-medium transition">
                                        Log In
                                    </button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    )
}

export default Header