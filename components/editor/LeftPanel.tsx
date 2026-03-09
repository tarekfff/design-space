"use client";

import { useState } from "react";
import { useDesignSpace } from "@/contexts/DesignSpaceContext";
import {
    Type, Square, Circle, Minus, Image as ImageIcon,
    Upload, Grid3x3, Palette, Layers2
} from "lucide-react";

type Section = "elements" | "images" | "settings";

export default function LeftPanel() {
    const { addElement, canvasSettings, updateCanvasSettings } = useDesignSpace();
    const [section, setSection] = useState<Section>("elements");
    const [imageUrl, setImageUrl] = useState("");

    const addText = () => addElement({
        type: "text", x: Math.round(canvasSettings.width * 0.1), y: Math.round(canvasSettings.height * 0.1),
        width: 300, height: 60, text: "Double-click to edit",
        fontSize: 32, fill: "#ffffff", fontFamily: "Inter", fontWeight: "700", align: "left",
    });

    const addRect = () => addElement({
        type: "rect", x: Math.round(canvasSettings.width / 2 - 100), y: Math.round(canvasSettings.height / 2 - 60),
        width: 200, height: 120, fill: "#6366f1", cornerRadius: 12,
    });

    const addCircle = () => addElement({
        type: "circle", x: Math.round(canvasSettings.width / 2 - 60), y: Math.round(canvasSettings.height / 2 - 60),
        width: 120, height: 120, fill: "#8b5cf6",
    });

    const addLine = () => addElement({
        type: "line", x: Math.round(canvasSettings.width * 0.1), y: Math.round(canvasSettings.height * 0.5),
        width: Math.round(canvasSettings.width * 0.8), height: 0, stroke: "#94a3b8", strokeWidth: 2,
    });

    const addImageFromUrl = () => {
        if (!imageUrl.trim()) return;
        addElement({ type: "image", x: 50, y: 50, width: 400, height: 300, src: imageUrl.trim() });
        setImageUrl("");
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            addElement({ type: "image", x: 50, y: 50, width: 400, height: 300, src: ev.target?.result as string });
        };
        reader.readAsDataURL(file);
        e.target.value = "";
    };

    const TABS = [
        { id: "elements" as Section, label: "Elements", icon: <Layers2 className="w-3.5 h-3.5" /> },
        { id: "images" as Section, label: "Images", icon: <ImageIcon className="w-3.5 h-3.5" /> },
        { id: "settings" as Section, label: "Canvas", icon: <Palette className="w-3.5 h-3.5" /> },
    ];

    return (
        <aside className="w-64 flex flex-col overflow-hidden z-10 flex-shrink-0 bg-gradient-to-b from-[#1a1a26] to-[#15151f] border-r border-white/[0.06]">

            {/* Section Tabs */}
            <div className="flex p-2 gap-1 border-b border-white/[0.05] bg-black/15">
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setSection(tab.id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-semibold transition-colors duration-150 ${section === tab.id
                                ? "text-white shadow-lg bg-gradient-to-br from-indigo-500/25 to-indigo-700/15 border border-indigo-500/25"
                                : "text-slate-600 hover:text-slate-400 hover:bg-white/[0.04] border border-transparent"
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">

                {/* ── Elements ── */}
                {section === "elements" && (
                    <>
                        <SectionLabel>Basic Shapes</SectionLabel>
                        <div className="grid grid-cols-2 gap-2">
                            <ElementTile
                                icon={<Type className="w-6 h-6" />}
                                label="Text"
                                onClick={addText}
                                gradient="from-indigo-500/20 to-indigo-600/10"
                                iconColor="text-indigo-400"
                                hoverGlow="hover:shadow-indigo-500/20"
                            />
                            <ElementTile
                                icon={<Square className="w-6 h-6" />}
                                label="Rectangle"
                                onClick={addRect}
                                gradient="from-violet-500/20 to-violet-600/10"
                                iconColor="text-violet-400"
                                hoverGlow="hover:shadow-violet-500/20"
                            />
                            <ElementTile
                                icon={<Circle className="w-6 h-6" />}
                                label="Circle"
                                onClick={addCircle}
                                gradient="from-purple-500/20 to-purple-600/10"
                                iconColor="text-purple-400"
                                hoverGlow="hover:shadow-purple-500/20"
                            />
                            <ElementTile
                                icon={<Minus className="w-6 h-6" />}
                                label="Line"
                                onClick={addLine}
                                gradient="from-slate-500/20 to-slate-600/10"
                                iconColor="text-slate-400"
                                hoverGlow="hover:shadow-slate-500/20"
                            />
                        </div>

                        {/* Keyboard shortcut hints */}
                        <div className="rounded-xl p-3 bg-white/[0.02] border border-white/[0.04]">
                            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">Shortcuts</p>
                            <div className="space-y-1.5">
                                {[
                                    ["⌘Z", "Undo"],
                                    ["⌘⇧Z", "Redo"],
                                    ["⌘D", "Duplicate"],
                                    ["Delete", "Remove"],
                                    ["⌘]", "Bring Forward"],
                                    ["⌘[", "Send Back"],
                                ].map(([key, label]) => (
                                    <div key={key} className="flex items-center justify-between">
                                        <span className="text-[11px] text-slate-600">{label}</span>
                                        <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold text-slate-500 bg-white/[0.05] border border-white/[0.08]">{key}</kbd>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* ── Images ── */}
                {section === "images" && (
                    <div className="space-y-4">
                        <SectionLabel>Upload Image</SectionLabel>
                        <label className="flex flex-col items-center gap-3 p-5 rounded-xl cursor-pointer group transition-colors duration-150 border-2 border-dashed border-white/[0.08] hover:border-indigo-500/40 bg-white/[0.02] hover:bg-indigo-500/[0.04]">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-indigo-500/[0.12] border border-indigo-500/20 group-hover:scale-110 transition-transform">
                                <Upload className="w-5 h-5 text-indigo-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-sm font-semibold text-slate-300">Click to upload</p>
                                <p className="text-xs text-slate-600 mt-0.5">PNG, JPG, WEBP, GIF</p>
                            </div>
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                        </label>

                        <div className="flex items-center gap-3">
                            <div className="h-px flex-1 bg-white/[0.05]" />
                            <span className="text-[10px] text-slate-700 font-medium uppercase tracking-wider">or URL</span>
                            <div className="h-px flex-1 bg-white/[0.05]" />
                        </div>

                        <div className="space-y-2">
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={e => setImageUrl(e.target.value)}
                                onKeyDown={e => e.key === "Enter" && addImageFromUrl()}
                                placeholder="https://…"
                                className="panel-input"
                            />
                            <button
                                onClick={addImageFromUrl}
                                className="w-full py-2.5 text-white text-sm font-semibold rounded-xl transition-colors duration-150 flex items-center justify-center gap-2 hover:opacity-90 bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/25"
                            >
                                <ImageIcon className="w-4 h-4" />
                                Add Image
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Canvas Settings ── */}
                {section === "settings" && (
                    <div className="space-y-4">
                        <SectionLabel>Canvas Size</SectionLabel>
                        <div className="grid grid-cols-2 gap-2">
                            <LabeledInput label="Width" value={canvasSettings.width} onChange={v => updateCanvasSettings({ width: v })} suffix="px" />
                            <LabeledInput label="Height" value={canvasSettings.height} onChange={v => updateCanvasSettings({ height: v })} suffix="px" />
                        </div>

                        {/* Preset sizes */}
                        <SectionLabel>Quick Presets</SectionLabel>
                        <div className="space-y-1.5">
                            {[
                                { label: "Instagram Post", w: 1080, h: 1080 },
                                { label: "Instagram Story", w: 1080, h: 1920 },
                                { label: "Twitter/X Post", w: 1200, h: 675 },
                                { label: "LinkedIn Banner", w: 1584, h: 396 },
                                { label: "A4 Landscape", w: 1190, h: 842 },
                            ].map(p => (
                                <button
                                    key={p.label}
                                    onClick={() => updateCanvasSettings({ width: p.w, height: p.h })}
                                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors duration-150 group bg-white/[0.03] border border-white/[0.05] hover:border-indigo-500/25 hover:bg-indigo-500/[0.06]"
                                >
                                    <span className="text-xs font-medium text-slate-400 group-hover:text-slate-200 transition-colors">{p.label}</span>
                                    <span className="text-[10px] font-mono text-slate-600 group-hover:text-indigo-400 transition-colors">{p.w}×{p.h}</span>
                                </button>
                            ))}
                        </div>

                        <SectionLabel>Background</SectionLabel>
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                            <input
                                type="color"
                                value={canvasSettings.backgroundColor}
                                onChange={e => updateCanvasSettings({ backgroundColor: e.target.value })}
                                className="w-10 h-10 rounded-lg border border-white/10 cursor-pointer bg-transparent p-0.5 flex-shrink-0"
                            />
                            <div>
                                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">Color</p>
                                <span className="text-xs font-mono text-slate-400 uppercase">{canvasSettings.backgroundColor}</span>
                            </div>
                        </div>

                        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] hover:bg-white/[0.05] transition-colors group">
                            <div
                                onClick={() => updateCanvasSettings({ showGrid: !canvasSettings.showGrid })}
                                className={`w-9 h-5 rounded-full flex-shrink-0 transition-colors ${canvasSettings.showGrid
                                        ? "bg-gradient-to-r from-indigo-500 to-indigo-700"
                                        : "bg-white/[0.08]"
                                    }`}
                            >
                                <div className={`w-4 h-4 bg-white rounded-full shadow-lg transition-transform m-0.5 ${canvasSettings.showGrid ? "translate-x-4" : ""}`} />
                            </div>
                            <div className="flex items-center gap-2">
                                <Grid3x3 className="w-3.5 h-3.5 text-slate-500" />
                                <span className="text-sm font-medium text-slate-400 group-hover:text-slate-300 transition-colors">Show Grid</span>
                            </div>
                        </label>
                    </div>
                )}
            </div>
        </aside>
    );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest whitespace-nowrap">{children}</p>
            <div className="h-px flex-1 bg-white/[0.04]" />
        </div>
    );
}

function ElementTile({ icon, label, onClick, gradient, iconColor, hoverGlow }: {
    icon: React.ReactNode; label: string; onClick: () => void;
    gradient: string; iconColor: string; hoverGlow: string;
}) {
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center gap-2.5 p-4 rounded-xl border border-white/[0.06] bg-gradient-to-b ${gradient} hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.98] active:translate-y-0 hover:shadow-lg ${hoverGlow} transition-all duration-150 hover:border-white/[0.12]`}
        >
            <span className={iconColor}>{icon}</span>
            <span className="text-[11px] font-semibold text-slate-400">{label}</span>
        </button>
    );
}

function LabeledInput({ label, value, onChange, suffix, id }: {
    label: string; value: number; onChange: (v: number) => void; suffix?: string; id?: string;
}) {
    const inputId = id || label.toLowerCase().replace(/\s+/g, "-");
    return (
        <div>
            <label htmlFor={inputId} className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1.5">{label}</label>
            <div className="relative">
                <input
                    id={inputId}
                    name={inputId}
                    type="number"
                    inputMode="numeric"
                    value={value}
                    onChange={e => onChange(+e.target.value)}
                    min={1} max={5000}
                    className="panel-input pr-7"
                />
                {suffix && (
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-600 font-medium pointer-events-none">{suffix}</span>
                )}
            </div>
        </div>
    );
}
