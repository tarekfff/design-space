"use client";

import { useDesignSpace, CanvasElement } from "@/contexts/DesignSpaceContext";
import {
    AlignLeft, AlignCenter, AlignRight,
    Bold, Italic, Underline,
    Trash2, Copy, Layers, ArrowUp, ArrowDown,
    MousePointer2
} from "lucide-react";

const FONTS = [
    "Inter", "Roboto", "Montserrat", "Poppins", "Playfair Display",
    "Bebas Neue", "Oswald", "Lora", "Nunito", "Raleway",
    "Work Sans", "DM Sans", "Space Grotesk", "Outfit"
];

export default function RightPanel() {
    const {
        elements, selectedId, updateElement, deleteElement,
        duplicateElement, bringForward, sendBackward,
    } = useDesignSpace();

    const selected = elements.find(el => el.id === selectedId);

    if (!selectedId || !selected) {
        return (
            <aside className="w-64 flex flex-col overflow-hidden flex-shrink-0 bg-gradient-to-b from-[#1a1a26] to-[#15151f] border-l border-white/[0.06]">
                {/* Empty state */}
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-indigo-500/[0.08] border border-indigo-500/15">
                        <MousePointer2 className="w-7 h-7 text-indigo-500/60" />
                    </div>
                    <p className="text-sm font-semibold text-slate-400 mb-1">No selection</p>
                    <p className="text-xs text-slate-700 leading-relaxed">Click an element on the canvas to edit its properties</p>
                </div>

                {/* Layers list */}
                {elements.length > 0 && (
                    <div className="border-t border-white/[0.05]">
                        <div className="px-4 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Layers className="w-3.5 h-3.5 text-slate-600" />
                                <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Layers</p>
                            </div>
                            <span className="text-[10px] font-mono text-slate-700 bg-white/[0.05] px-1.5 py-0.5 rounded">{elements.length}</span>
                        </div>
                        <div className="space-y-0.5 px-2 pb-3 max-h-56 overflow-y-auto">
                            {[...elements].reverse().map((el) => (
                                <LayerRow key={el.id} el={el} />
                            ))}
                        </div>
                    </div>
                )}
            </aside>
        );
    }

    const upd = (k: Partial<CanvasElement>) => updateElement(selectedId, k);

    const typeLabel = selected.type === "text"
        ? (selected.text?.slice(0, 20) || "Text Element")
        : selected.type.charAt(0).toUpperCase() + selected.type.slice(1);

    const typeColors: Record<string, string> = {
        text: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        rect: "text-violet-400 bg-violet-500/10 border-violet-500/20",
        circle: "text-purple-400 bg-purple-500/10 border-purple-500/20",
        line: "text-slate-400 bg-slate-500/10 border-slate-500/20",
        image: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    };
    const typeColor = typeColors[selected.type] || typeColors.rect;

    return (
        <aside className="w-64 flex flex-col overflow-hidden flex-shrink-0 bg-gradient-to-b from-[#1a1a26] to-[#15151f] border-l border-white/[0.06]">
            {/* Header */}
            <div className="p-3 border-b border-white/[0.05] flex items-center gap-2 bg-black/15">
                <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${typeColor}`}>
                    {selected.type}
                </span>
                <p className="text-xs font-semibold text-slate-300 truncate flex-1">
                    {typeLabel}
                </p>
                <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                        onClick={() => duplicateElement(selectedId)}
                        className="p-1.5 rounded-lg hover:bg-white/[0.08] text-slate-600 hover:text-indigo-400 transition-colors duration-150"
                        title="Duplicate"
                        aria-label="Duplicate element (⌘D)"
                    >
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => deleteElement(selectedId)}
                        className="p-1.5 rounded-lg hover:bg-red-500/15 text-slate-600 hover:text-red-400 transition-colors duration-150"
                        title="Delete element"
                        aria-label="Delete element"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-px">

                {/* Layer Order */}
                <PropGroup title="Layer Order">
                    <div className="flex gap-2">
                        <ActionBtn icon={<ArrowUp className="w-3.5 h-3.5" />} label="Bring Up" onClick={() => bringForward(selectedId)} />
                        <ActionBtn icon={<ArrowDown className="w-3.5 h-3.5" />} label="Send Down" onClick={() => sendBackward(selectedId)} />
                    </div>
                </PropGroup>

                {/* Transform */}
                <PropGroup title="Transform">
                    <div className="grid grid-cols-2 gap-2">
                        <NumInput label="X" value={selected.x} onChange={v => upd({ x: v })} />
                        <NumInput label="Y" value={selected.y} onChange={v => upd({ y: v })} />
                        <NumInput label="W" value={selected.width} onChange={v => upd({ width: v })} />
                        <NumInput label="H" value={selected.height} onChange={v => upd({ height: v })} />
                        <NumInput label="Rotate°" value={selected.rotation || 0} onChange={v => upd({ rotation: v })} />
                        <NumInput label="Opacity%" value={Math.round((selected.opacity ?? 1) * 100)} onChange={v => upd({ opacity: v / 100 })} min={0} max={100} />
                    </div>
                </PropGroup>

                {/* Text Properties */}
                {selected.type === "text" && (
                    <PropGroup title="Text">
                        <textarea
                            value={selected.text || ""}
                            onChange={e => upd({ text: e.target.value })}
                            rows={3}
                            className="panel-input resize-none"
                        />

                        <select
                            value={selected.fontFamily || "Inter"}
                            onChange={e => upd({ fontFamily: e.target.value })}
                            className="panel-input"
                        >
                            {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                        </select>

                        <NumInput label="Font Size" value={selected.fontSize || 24} onChange={v => upd({ fontSize: v })} />

                        {/* Style toggles */}
                        <div className="flex gap-1.5">
                            <ToggleBtn active={selected.fontWeight === "700"} onClick={() => upd({ fontWeight: selected.fontWeight === "700" ? "400" : "700" })} title="Bold">
                                <Bold className="w-3.5 h-3.5" />
                            </ToggleBtn>
                            <ToggleBtn active={selected.fontStyle === "italic"} onClick={() => upd({ fontStyle: selected.fontStyle === "italic" ? "normal" : "italic" })} title="Italic">
                                <Italic className="w-3.5 h-3.5" />
                            </ToggleBtn>
                            <ToggleBtn active={selected.textDecoration === "underline"} onClick={() => upd({ textDecoration: selected.textDecoration === "underline" ? "" : "underline" })} title="Underline">
                                <Underline className="w-3.5 h-3.5" />
                            </ToggleBtn>
                            <div className="w-px bg-white/[0.07] mx-0.5" />
                            {(["left", "center", "right"] as const).map(a => (
                                <ToggleBtn key={a} active={selected.align === a} onClick={() => upd({ align: a })} title={`Align ${a}`}>
                                    {a === "left" ? <AlignLeft className="w-3.5 h-3.5" /> : a === "center" ? <AlignCenter className="w-3.5 h-3.5" /> : <AlignRight className="w-3.5 h-3.5" />}
                                </ToggleBtn>
                            ))}
                        </div>

                        <ColorPicker label="Text Color" value={selected.fill || "#ffffff"} onChange={v => upd({ fill: v })} />
                        <ColorPicker label="Background" value={selected.backgroundColor || "#ffffff00"} onChange={v => upd({ backgroundColor: v })} />
                    </PropGroup>
                )}

                {/* Fill & Stroke */}
                {selected.type !== "text" && selected.type !== "image" && selected.type !== "line" && (
                    <PropGroup title="Fill & Stroke">
                        <ColorPicker label="Fill color" value={selected.fill || "#6366f1"} onChange={v => upd({ fill: v })} />
                        <ColorPicker label="Stroke color" value={selected.stroke || "#000000"} onChange={v => upd({ stroke: v })} />
                        <NumInput label="Stroke Width" value={selected.strokeWidth || 0} onChange={v => upd({ strokeWidth: v })} />
                        {selected.type === "rect" && (
                            <NumInput label="Corner Radius" value={selected.cornerRadius || 0} onChange={v => upd({ cornerRadius: v })} />
                        )}
                    </PropGroup>
                )}

                {/* Line */}
                {selected.type === "line" && (
                    <PropGroup title="Line Style">
                        <ColorPicker label="Color" value={selected.stroke || "#94a3b8"} onChange={v => upd({ stroke: v })} />
                        <NumInput label="Thickness" value={selected.strokeWidth || 2} onChange={v => upd({ strokeWidth: v })} />
                    </PropGroup>
                )}

                {/* Shadow */}
                {selected.type !== "line" && (
                    <PropGroup title="Shadow">
                        <ColorPicker label="Color" value={selected.shadowColor || "#00000040"} onChange={v => upd({ shadowColor: v })} />
                        <div className="grid grid-cols-3 gap-2">
                            <NumInput label="Blur" value={selected.shadowBlur || 0} onChange={v => upd({ shadowBlur: v })} />
                            <NumInput label="X" value={selected.shadowOffsetX || 0} onChange={v => upd({ shadowOffsetX: v })} />
                            <NumInput label="Y" value={selected.shadowOffsetY || 0} onChange={v => upd({ shadowOffsetY: v })} />
                        </div>
                    </PropGroup>
                )}

                {/* Layers at bottom */}
                {elements.length > 1 && (
                    <PropGroup title={`All Layers (${elements.length})`}>
                        <div className="space-y-0.5 max-h-48 overflow-y-auto -mx-1">
                            {[...elements].reverse().map((el) => (
                                <LayerRow key={el.id} el={el} />
                            ))}
                        </div>
                    </PropGroup>
                )}
            </div>
        </aside>
    );
}

function LayerRow({ el }: { el: CanvasElement }) {
    const { selectElement, selectedId, deleteElement } = useDesignSpace();
    const isSelected = selectedId === el.id;

    const typeIcons: Record<string, string> = {
        text: "T",
        rect: "▭",
        circle: "○",
        line: "―",
        image: "⊞",
    };

    return (
        <div
            onClick={() => selectElement(el.id)}
            className={`group flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors duration-150 text-xs font-medium ${isSelected
                    ? "text-indigo-300 border border-indigo-500/25 bg-indigo-500/[0.12]"
                    : "text-slate-500 hover:text-slate-300 border border-transparent hover:border-white/[0.05] hover:bg-white/[0.03]"
                }`}
        >
            <span className="text-[10px] opacity-50 font-mono w-3 text-center flex-shrink-0">
                {typeIcons[el.type] || "·"}
            </span>
            <span className="flex-1 truncate capitalize">
                {el.type === "text" ? (el.text?.slice(0, 16) || "Text") : el.type}
            </span>
            <button
                onClick={e => { e.stopPropagation(); deleteElement(el.id); }}
                className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 transition-opacity"
                aria-label={`Delete ${el.type} layer`}
            >
                <Trash2 className="w-3 h-3" />
            </button>
        </div>
    );
}

function PropGroup({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="p-3 space-y-2.5 border-b border-white/[0.04]">
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{title}</p>
            {children}
        </div>
    );
}

function NumInput({ label, value, onChange, min, max }: {
    label: string; value: number; onChange: (v: number) => void; min?: number; max?: number;
}) {
    const id = `num-${label.toLowerCase().replace(/[^a-z0-9]/g, "-")}`;
    return (
        <div>
            <label htmlFor={id} className="text-[10px] text-slate-600 font-bold uppercase tracking-wider block mb-1">{label}</label>
            <input
                id={id}
                name={id}
                type="number"
                inputMode="numeric"
                value={Math.round(value * 10) / 10}
                onChange={e => onChange(parseFloat(e.target.value) || 0)}
                min={min} max={max}
                className="panel-input"
            />
        </div>
    );
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
    return (
        <div className="flex items-center gap-2.5 rounded-lg p-2 border border-white/[0.05] bg-white/[0.03]">
            <div className="relative flex-shrink-0">
                <div
                    className="w-8 h-8 rounded-lg border border-white/15 overflow-hidden cursor-pointer"
                    style={{ backgroundColor: value.slice(0, 7) }}
                >
                    <input
                        type="color"
                        value={value.slice(0, 7)}
                        onChange={e => onChange(e.target.value)}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    />
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <label className="text-[10px] text-slate-600 font-bold uppercase tracking-wider block leading-tight">{label}</label>
                <span className="text-xs font-mono text-slate-400">{value.slice(0, 7).toUpperCase()}</span>
            </div>
        </div>
    );
}

function ActionBtn({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-slate-500 hover:text-indigo-400 transition-colors duration-150 bg-white/[0.03] border border-white/[0.06] hover:border-indigo-500/25 hover:bg-indigo-500/[0.08]"
            title={label}
        >
            {icon} {label}
        </button>
    );
}

function ToggleBtn({ active, onClick, children, title }: {
    active: boolean; onClick: () => void; children: React.ReactNode; title: string;
}) {
    return (
        <button
            onClick={onClick}
            title={title}
            className={`flex-1 py-2 flex items-center justify-center rounded-lg border transition-colors duration-150 ${active
                    ? "text-white border-indigo-500/50 shadow-md shadow-indigo-500/15 bg-gradient-to-br from-indigo-500/60 to-indigo-700/50"
                    : "border-white/[0.06] text-slate-600 hover:text-slate-400 hover:border-white/[0.12] bg-white/[0.03]"
                }`}
        >
            {children}
        </button>
    );
}
