// Layout.jsx — Shared layout wrapper with sidebar + header
import { useState } from "react";
import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";

export default function Layout({ children, title, subtitle, showBack }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-surface-950">
            {/* Sidebar */}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header
                    title={title}
                    subtitle={subtitle}
                    showBack={showBack}
                    onMenuToggle={() => setSidebarOpen(prev => !prev)}
                />
                <main className="flex-1 overflow-y-auto">
                    <div className="page-enter">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
