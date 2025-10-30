import Footer from "@/components/footer";
import Header from "@/components/header";
import Link from "next/link";

export default function Home() {
    return (
        <>
            <Header />

            <main className="flex flex-col justify-center items-center min-h-[calc(100vh-140px)]">
                <div className="w-full max-w-4xl mx-auto py-20 px-6">
                    <div className="text-center">
                        <h2 className="text-6xl font-bold mb-6 text-[#f5f7fa]">Welcome to PrimeTrade</h2>
                        <p className="text-xl text-[#a8aec4] mb-12 max-w-2xl mx-auto leading-relaxed">
                            Your all-in-one platform for managing your tasks with ease and efficiency.
                        </p>
                        <Link href="/tasks">
                            <button className="bg-[#4a90e2] hover:bg-[#3a75c4] text-white px-8 py-3 rounded-lg text-lg font-medium cursor-pointer transition">Get Started</button>
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
