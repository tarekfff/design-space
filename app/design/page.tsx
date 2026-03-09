"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDesignSpace } from "@/contexts/DesignSpaceContext";
import {
    Plus, Layout, Trash2, ExternalLink, Clock,
    Instagram, Facebook, Linkedin, Youtube, Twitter,
    Monitor, Palette, Layers, Github, Sparkles, ArrowRight
} from "lucide-react";

const PRESETS = [
    { id: "instagram_post", label: "Instagram Post", icon: Instagram, w: 1080, h: 1080, from: "from-orange-500", to: "to-pink-500", desc: "1080 × 1080" },
    { id: "instagram_story", label: "Instagram Story", icon: Instagram, w: 1080, h: 1920, from: "from-purple-500", to: "to-pink-500", desc: "1080 × 1920" },
    { id: "facebook_post", label: "Facebook Post", icon: Facebook, w: 1200, h: 630, from: "from-blue-500", to: "to-blue-700", desc: "1200 × 630" },
    { id: "youtube_thumbnail", label: "YouTube Thumb", icon: Youtube, w: 1280, h: 720, from: "from-red-500", to: "to-red-700", desc: "1280 × 720" },
    { id: "twitter_card", label: "Twitter / X", icon: Twitter, w: 1200, h: 628, from: "from-slate-400", to: "to-slate-600", desc: "1200 × 628" },
    { id: "linkedin_post", label: "LinkedIn Post", icon: Linkedin, w: 1200, h: 627, from: "from-sky-500", to: "to-blue-700", desc: "1200 × 627" },
    { id: "presentation", label: "Presentation", icon: Monitor, w: 1920, h: 1080, from: "from-emerald-500", to: "to-teal-600", desc: "1920 × 1080" },
    { id: "custom", label: "Custom Size", icon: Palette, w: 0, h: 0, from: "from-indigo-500", to: "to-violet-600", desc: "Any size" },
];

export default function DesignHomePage() {
    const router = useRouter();
    const { designSpaces, createDesignSpace, deleteDesignSpace } = useDesignSpace();

    const [showCustom, setShowCustom] = useState(false);
    const [customW, setCustomW] = useState(800);
    const [customH, setCustomH] = useState(600);
    const [customName, setCustomName] = useState("");

    const handlePreset = (preset: typeof PRESETS[0]) => {
        if (preset.id === "custom") { setShowCustom(true); return; }
        const id = createDesignSpace({ name: preset.label, width: preset.w, height: preset.h, preset: preset.id });
        router.push(`/design/${id}`);
    };

    const handleCustomCreate = () => {
        const w = Math.max(50, Math.min(5000, customW));
        const h = Math.max(50, Math.min(5000, customH));
        const id = createDesignSpace({ name: customName || "Custom Design", width: w, height: h, preset: "custom" });
        setShowCustom(false);
        router.push(`/design/${id}`);
    };

    return (
        <div className="min-h-screen text-white flex flex-col bg-[#0a0a14]">
            {/* Gradient glow at top */}
            <div className="fixed inset-x-0 top-0 h-[500px] pointer-events-none bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.15),transparent_70%)]" />

            {/* ── Navbar ── */}
            <nav className="relative z-30 flex items-center justify-between px-6 md:px-10 h-16 border-b border-white/5 bg-[#0a0a14]/80 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
                        <Layers className="w-4.5 h-4.5 text-white" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">Design Space</span>
                </div>
                <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white border border-white/10 hover:border-white/20 hover:bg-white/5 transition-colors duration-150"
                >
                    <Github className="w-4 h-4" />
                    <span className="hidden sm:inline">Open Source</span>
                </a>
            </nav>

            <main className="relative z-10 w-full max-w-5xl mx-auto px-6 md:px-10 pt-16 pb-24 flex-1">

                {/* ── Hero ── */}
                <section className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest mb-8 text-indigo-300 bg-indigo-500/10 border border-indigo-400/20">
                        <Sparkles className="w-3.5 h-3.5" />
                        Free &amp; Open Source
                    </div>
                    <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight mb-6 leading-[1.08] [text-wrap:balance]">
                        Your Design
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400">
                            Space
                        </span>
                    </h1>
                    <p className="text-slate-400 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
                        Create stunning designs for social media, presentations, and more.
                        No login. No limits.
                    </p>
                </section>

                {/* ── Preset Cards ── */}
                <section className="mb-20">
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Choose a Format</h2>
                        <div className="h-px flex-1 bg-gradient-to-r from-white/5 to-transparent" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {PRESETS.map((preset) => {
                            const Icon = preset.icon;
                            return (
                                <button
                                    key={preset.id}
                                    onClick={() => handlePreset(preset)}
                                    className="group relative flex flex-col items-center gap-3 p-6 rounded-2xl cursor-pointer text-center transition-all duration-200 hover:-translate-y-1 active:translate-y-0 bg-white/[0.02] hover:bg-white/[0.05] border border-white/10 hover:border-white/20 hover:shadow-lg hover:shadow-indigo-500/10"
                                >
                                    {/* Top accent line */}
                                    <div className={`absolute inset-x-4 top-0 h-[2px] rounded-full opacity-50 group-hover:opacity-80 transition-opacity bg-gradient-to-r ${preset.from} ${preset.to}`} />

                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg bg-gradient-to-br ${preset.from} ${preset.to} group-hover:scale-110 transition-transform duration-200`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-white text-sm leading-tight">{preset.label}</p>
                                        <p className="text-slate-500 text-[11px] mt-1 font-mono">{preset.desc}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* ── Custom Size Modal ── */}
                {showCustom && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md"
                        onClick={e => { if (e.target === e.currentTarget) setShowCustom(false); }}
                    >
                        <div className="w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden bg-[#12121e] border border-white/10">
                            <div className="h-1 bg-gradient-to-r from-indigo-500 to-violet-600" />
                            <div className="p-7">
                                <h3 className="text-xl font-black mb-1">Custom Canvas</h3>
                                <p className="text-slate-500 text-sm mb-6">Set your canvas dimensions</p>

                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="custom-name" className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Design Name</label>
                                        <input
                                            id="custom-name"
                                            name="design-name"
                                            type="text"
                                            value={customName}
                                            onChange={e => setCustomName(e.target.value)}
                                            placeholder="My custom design…"
                                            autoComplete="off"
                                            className="panel-input"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label htmlFor="custom-w" className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Width (px)</label>
                                            <input id="custom-w" name="canvas-width" type="number" inputMode="numeric" value={customW} onChange={e => setCustomW(+e.target.value)} min={50} max={5000} className="panel-input" />
                                        </div>
                                        <div>
                                            <label htmlFor="custom-h" className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Height (px)</label>
                                            <input id="custom-h" name="canvas-height" type="number" inputMode="numeric" value={customH} onChange={e => setCustomH(+e.target.value)} min={50} max={5000} className="panel-input" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setShowCustom(false)}
                                        className="flex-1 py-3 rounded-xl font-semibold text-sm text-slate-400 hover:text-white transition-colors duration-150 border border-white/10 hover:border-white/20"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCustomCreate}
                                        className="flex-1 py-3 rounded-xl text-white font-bold text-sm transition-all duration-150 flex items-center justify-center gap-2 hover:brightness-110 bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/30"
                                    >
                                        Create <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── My Design Spaces ── */}
                {designSpaces.length > 0 && (
                    <section>
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">
                                My Designs
                            </h2>
                            <span className="text-[10px] font-mono text-slate-600 bg-white/5 px-2 py-0.5 rounded-md border border-white/10">
                                {designSpaces.length}
                            </span>
                            <div className="h-px flex-1 bg-gradient-to-r from-white/5 to-transparent" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {designSpaces.map((ds) => (
                                <div
                                    key={ds.id}
                                    className="group rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-1 bg-[#111119] border border-white/10 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/10"
                                >
                                    {/* Thumbnail */}
                                    <div className="aspect-video relative overflow-hidden flex items-center justify-center bg-[#0d0d15]">
                                        {ds.thumbnail ? (
                                            <img src={ds.thumbnail} alt={ds.name} className="w-full h-full object-contain" />
                                        ) : (
                                            <div className="flex flex-col items-center gap-3 opacity-25">
                                                <Layout className="w-10 h-10" />
                                                <span className="text-xs font-mono text-slate-400">{ds.settings.width} × {ds.settings.height}</span>
                                            </div>
                                        )}
                                        {/* Hover overlay */}
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/60 backdrop-blur-sm">
                                            <button
                                                onClick={() => router.push(`/design/${ds.id}`)}
                                                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-bold transition-all duration-150 hover:brightness-110 bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/40"
                                            >
                                                Open <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Info row */}
                                    <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-t border-white/5 bg-[#111119]">
                                        <div className="min-w-0">
                                            <p className="font-semibold text-sm text-white truncate">{ds.name}</p>
                                            <div className="flex items-center gap-2 text-slate-500 text-[11px] mt-1">
                                                <Clock className="w-3 h-3 flex-shrink-0" />
                                                <span>{new Date(ds.updatedAt).toLocaleDateString()}</span>
                                                <span className="text-slate-700">·</span>
                                                <span className="font-mono text-slate-600">{ds.settings.width}×{ds.settings.height}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 flex-shrink-0">
                                            <button
                                                onClick={() => router.push(`/design/${ds.id}`)}
                                                className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-colors duration-150"
                                                title="Open editor"
                                                aria-label={`Open ${ds.name} in editor`}
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => { if (confirm(`Delete "${ds.name}"?`)) deleteDesignSpace(ds.id); }}
                                                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-150"
                                                title="Delete design"
                                                aria-label={`Delete ${ds.name}`}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* New Design button */}
                            <button
                                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                className="min-h-[200px] flex flex-col items-center justify-center gap-4 rounded-2xl transition-all duration-200 group hover:-translate-y-1 border-2 border-dashed border-white/10 hover:border-indigo-500/40 hover:bg-indigo-500/5"
                            >
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 bg-indigo-500/10 border border-indigo-500/20">
                                    <Plus className="w-6 h-6 text-indigo-400" />
                                </div>
                                <span className="text-sm font-semibold text-slate-500 group-hover:text-indigo-400 transition-colors">New Design</span>
                            </button>
                        </div>
                    </section>
                )}
            </main>

            {/* ── Footer ── */}
            <footer className="relative z-10 py-8 text-center text-slate-600 text-xs border-t border-white/5">
                Made with <span className="text-pink-500/70">♥</span> · Open Source · No data leaves your browser
            </footer>
        </div>
    );
}
