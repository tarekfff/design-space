"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useDesignSpace } from "@/contexts/DesignSpaceContext";
import {
    ArrowLeft, Save, Download, Undo2, Redo2,
    Pencil, Check, ChevronRight
} from "lucide-react";

export default function TopBar() {
    const {
        canvasSettings, updateCanvasSettings,
        saveDesignSpace, isDirty, stageRef,
        undo, redo, canUndo, canRedo,
    } = useDesignSpace();

    const [editingName, setEditingName] = useState(false);
    const [nameDraft, setNameDraft] = useState(canvasSettings.name);
    const [saved, setSaved] = useState(false);
    const nameRef = useRef<HTMLInputElement>(null);

    const handleSaveName = () => {
        updateCanvasSettings({ name: nameDraft || "Untitled Design" });
        setEditingName(false);
    };

    const handleSave = () => {
        let thumbnail: string | undefined;
        if (stageRef?.current) {
            thumbnail = stageRef.current.toDataURL({ pixelRatio: 0.2 });
        }
        saveDesignSpace(thumbnail);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleExportPNG = () => {
        if (!stageRef?.current) return;
        const uri = stageRef.current.toDataURL({ pixelRatio: 2 });
        const link = document.createElement("a");
        link.download = `${canvasSettings.name.replace(/\s+/g, "-")}.png`;
        link.href = uri;
        link.click();
    };

    return (
        <header className="h-14 flex-shrink-0 flex items-center justify-between px-4 gap-4 z-20 bg-gradient-to-b from-[#1a1a26] to-[#14141e] border-b border-white/[0.06] shadow-[0_1px_0_rgba(0,0,0,0.4)]">

            {/* Left: Back breadcrumb + Name */}
            <div className="flex items-center gap-2 min-w-0">
                <Link
                    href="/design"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/[0.07] text-slate-500 hover:text-slate-200 transition-colors duration-150 group flex-shrink-0"
                    title="Back to design spaces"
                >
                    <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                    <span className="hidden sm:inline text-xs font-medium">Designs</span>
                </Link>

                <ChevronRight className="w-3.5 h-3.5 text-slate-700 flex-shrink-0" />

                <div className="flex items-center gap-2 min-w-0">
                    {editingName ? (
                        <form onSubmit={(e) => { e.preventDefault(); handleSaveName(); }} className="flex items-center gap-2">
                            <input
                                ref={nameRef}
                                autoFocus
                                value={nameDraft}
                                onChange={e => setNameDraft(e.target.value)}
                                onBlur={handleSaveName}
                                className="border-b border-indigo-500 bg-transparent text-sm font-semibold text-white outline-none w-48 pb-0.5 placeholder:text-slate-600"
                            />
                            <button type="submit" className="p-1 text-emerald-400 hover:text-emerald-300">
                                <Check className="w-3.5 h-3.5" />
                            </button>
                        </form>
                    ) : (
                        <button
                            onClick={() => { setNameDraft(canvasSettings.name); setEditingName(true); }}
                            className="flex items-center gap-2 group px-2 py-1 rounded-md hover:bg-white/[0.05] transition-colors duration-150"
                        >
                            <span className="text-sm font-semibold text-white truncate max-w-[200px]">
                                {canvasSettings.name}
                            </span>
                            <Pencil className="w-3 h-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                    )}
                    {isDirty && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 shadow-[0_0_6px_rgba(251,191,36,0.5)]" title="Unsaved changes" />
                    )}
                </div>
            </div>

            {/* Center: Dimensions */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-500 border border-white/[0.05] bg-white/[0.03]">
                <span className="text-slate-400">{canvasSettings.width}</span>
                <span className="text-slate-700">×</span>
                <span className="text-slate-400">{canvasSettings.height}</span>
                <span className="text-slate-700 ml-0.5">px</span>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-1">
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.04] border border-white/[0.05]">
                    <button
                        onClick={undo}
                        disabled={!canUndo}
                        className="p-2 rounded-md hover:bg-white/[0.08] text-slate-500 hover:text-white disabled:opacity-20 transition-colors duration-150"
                        title="Undo"
                        aria-label="Undo (⌘Z)"
                    >
                        <Undo2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={redo}
                        disabled={!canRedo}
                        className="p-2 rounded-md hover:bg-white/[0.08] text-slate-500 hover:text-white disabled:opacity-20 transition-colors duration-150"
                        title="Redo"
                        aria-label="Redo (⌘⇧Z)"
                    >
                        <Redo2 className="w-3.5 h-3.5" />
                    </button>
                </div>

                <div className="w-px h-5 bg-white/[0.07] mx-1.5" />

                <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors duration-150 ${saved
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/25"
                        : isDirty
                            ? "bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/25 border border-indigo-500/30"
                            : "bg-white/[0.04] text-slate-500 hover:bg-white/[0.08] hover:text-slate-300 border border-white/[0.06]"
                        }`}
                    title="Save (⌘S)"
                >
                    {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{saved ? "Saved!" : "Save"}</span>
                </button>

                <button
                    onClick={handleExportPNG}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors duration-150 border border-white/[0.08] bg-white/[0.05] hover:bg-white/[0.09] text-slate-300 hover:text-white"
                    title="Export as PNG"
                >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Export</span>
                </button>
            </div>
        </header>
    );
}
