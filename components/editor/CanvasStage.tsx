"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useDesignSpace, CanvasElement } from "@/contexts/DesignSpaceContext";

// Import Konva components directly — SSR is prevented by the parent page
// which dynamically imports CanvasStage with { ssr: false }.
// Using next/dynamic per-component breaks Konva's internal checks.
import { Stage, Layer, Rect, Text, Circle, Line, Group, Image as KonvaImage, Transformer } from "react-konva";

// Load a URL as HTMLImageElement
function useHTMLImage(src?: string) {
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    useEffect(() => {
        if (!src) { setImage(null); return; }
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => setImage(img);
        img.src = src;
    }, [src]);
    return image;
}

function ImageEl({ el, ...rest }: { el: CanvasElement;[k: string]: any }) {
    const img = useHTMLImage(el.src);
    return img ? <KonvaImage image={img} {...rest} /> : null;
}

// Load Google Fonts
const loadFonts = async () => {
    const families = [
        "Inter", "Roboto", "Montserrat", "Poppins", "Playfair+Display",
        "Bebas+Neue", "Oswald", "Lora", "Nunito", "Raleway",
        "Work+Sans", "DM+Sans", "Space+Grotesk", "Outfit"
    ].map(f => `${f}:wght@400;500;600;700`).join("&family=");
    const link = document.createElement("link");
    link.href = `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return document.fonts.ready;
};

export default function CanvasStage() {
    const {
        elements, selectedId, selectElement, updateElement,
        deleteElement, duplicateElement, copyElement, pasteElement,
        bringForward, sendBackward, undo, redo, canvasSettings, setStageRef
    } = useDesignSpace();

    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [guides, setGuides] = useState<Array<{ type: "h" | "v"; pos: number }>>([]);
    const [fontsLoaded, setFontsLoaded] = useState(false);

    const stageRef = useRef<any>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const transformerRef = useRef<any>(null);
    const elementRefs = useRef<{ [id: string]: any }>({});

    // Load fonts
    useEffect(() => {
        loadFonts().then(() => setFontsLoaded(true));
    }, []);

    // Register stageRef with context
    useEffect(() => {
        if (stageRef.current) setStageRef(stageRef);
    }, [setStageRef]);

    // Fit canvas on mount / resize
    const fitView = useCallback(() => {
        if (!containerRef.current) return;
        const { width, height } = containerRef.current.getBoundingClientRect();
        const scaleX = width / canvasSettings.width;
        const scaleY = height / canvasSettings.height;
        const s = Math.min(scaleX, scaleY) * 0.9;
        setScale(s);
        setPosition({
            x: (width - canvasSettings.width * s) / 2,
            y: (height - canvasSettings.height * s) / 2,
        });
    }, [canvasSettings]);

    useEffect(() => {
        fitView();
        window.addEventListener("resize", fitView);
        return () => window.removeEventListener("resize", fitView);
    }, [fitView]);

    // Transformer sync
    useEffect(() => {
        if (!transformerRef.current) return;
        if (selectedId) {
            const node = elementRefs.current[selectedId];
            if (node) {
                transformerRef.current.nodes([node]);
                transformerRef.current.getLayer().batchDraw();
            }
        } else {
            transformerRef.current.nodes([]);
            transformerRef.current.getLayer()?.batchDraw();
        }
    }, [selectedId, elements]);

    // Keyboard shortcuts
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            const t = e.target as HTMLElement;
            if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) return;
            const mod = e.ctrlKey || e.metaKey;
            if (mod && e.key === "c") selectedId && copyElement(selectedId);
            if (mod && e.key === "v") pasteElement();
            if (mod && e.key === "d") { e.preventDefault(); selectedId && duplicateElement(selectedId); }
            if (mod && !e.shiftKey && e.key === "z") { e.preventDefault(); undo(); }
            if (mod && (e.key === "y" || (e.shiftKey && e.key === "z"))) { e.preventDefault(); redo(); }
            if ((e.key === "Delete" || e.key === "Backspace") && selectedId) { e.preventDefault(); deleteElement(selectedId); }
            if (mod && e.key === "]") { e.preventDefault(); selectedId && bringForward(selectedId); }
            if (mod && e.key === "[") { e.preventDefault(); selectedId && sendBackward(selectedId); }
            if (mod && (e.key === "=" || e.key === "+")) { e.preventDefault(); setScale(s => Math.min(5, s * 1.1)); }
            if (mod && e.key === "-") { e.preventDefault(); setScale(s => Math.max(0.1, s / 1.1)); }
            if (mod && e.key === "0") { e.preventDefault(); fitView(); }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [selectedId, undo, redo, duplicateElement, copyElement, pasteElement, deleteElement, bringForward, sendBackward, fitView]);

    // Zoom with Ctrl+wheel
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const handler = (e: WheelEvent) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const rect = container.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const direction = e.deltaY > 0 ? -1 : 1;
            const factor = 1.05;
            const newScale = Math.max(0.1, Math.min(5, scale * (direction > 0 ? factor : 1 / factor)));
            const mousePointTo = { x: (mx - position.x) / scale, y: (my - position.y) / scale };
            setScale(newScale);
            setPosition({ x: mx - mousePointTo.x * newScale, y: my - mousePointTo.y * newScale });
        };
        container.addEventListener("wheel", handler, { passive: false });
        return () => container.removeEventListener("wheel", handler);
    }, [scale, position]);

    const handleDragEnd = (e: any, id: string) => {
        const el = elements.find(el => el.id === id);
        const node = e.target;
        if (el?.type === "circle") {
            const r = node.radius();
            updateElement(id, { x: node.x() - r, y: node.y() - r, width: r * 2, height: r * 2 });
        } else {
            updateElement(id, { x: node.x(), y: node.y() });
        }
        setIsDragging(false);
        setGuides([]);
    };

    const handleTransformEnd = (e: any, id: string) => {
        const node = e.target;
        const el = elements.find(el => el.id === id);
        if (!el) return;

        if (el.type === "circle") {
            const r = node.radius() * node.scaleX();
            node.scaleX(1); node.scaleY(1); node.radius(r);
            updateElement(id, { x: node.x() - r, y: node.y() - r, width: r * 2, height: r * 2 });
        } else if (el.type === "text") {
            const w = Math.max(20, node.width() * node.scaleX());
            const h = Math.max(20, node.height() * node.scaleY());
            node.scaleX(1); node.scaleY(1);
            node.width(w); node.height(h);
            node.findOne?.("Text")?.width(w);
            updateElement(id, { x: node.x(), y: node.y(), width: w, height: h });
        } else {
            const w = Math.max(5, node.width() * node.scaleX());
            const h = Math.max(5, node.height() * node.scaleY());
            node.width(w); node.height(h);
            node.scaleX(1); node.scaleY(1);
            updateElement(id, { x: node.x(), y: node.y(), width: w, height: h });
        }
    };

    const renderElement = (el: CanvasElement) => {
        const common = {
            ref: (node: any) => { if (node) elementRefs.current[el.id] = node; },
            onClick: () => selectElement(el.id),
            onTap: () => selectElement(el.id),
            draggable: true,
            onDragStart: () => { selectElement(el.id); setIsDragging(true); },
            onDragEnd: (e: any) => handleDragEnd(e, el.id),
            onTransformEnd: (e: any) => handleTransformEnd(e, el.id),
            opacity: el.opacity ?? 1,
            rotation: el.rotation ?? 0,
        };

        switch (el.type) {
            case "text":
                return (
                    <Group
                        key={el.id}
                        {...common}
                        x={el.x} y={el.y}
                        width={el.width} height={el.height}
                    >
                        {el.backgroundColor && (
                            <Rect width={el.width} height={el.height} fill={el.backgroundColor} />
                        )}
                        <Text
                            text={el.text || ""}
                            width={el.width} height={el.height}
                            fontSize={el.fontSize || 24}
                            fontFamily={el.fontFamily || "Inter"}
                            fontStyle={`${el.fontStyle || ""} ${el.fontWeight || ""}`}
                            fill={el.fill || "#000000"}
                            align={el.align || "left"}
                            verticalAlign={el.verticalAlign || "top"}
                            lineHeight={el.lineHeight || 1.2}
                            letterSpacing={el.letterSpacing || 0}
                            padding={el.padding || 0}
                        />
                    </Group>
                );

            case "rect":
                return (
                    <Rect
                        key={el.id}
                        {...common}
                        x={el.x} y={el.y}
                        width={el.width} height={el.height}
                        fill={el.fill || "#6366f1"}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth || 0}
                        cornerRadius={el.cornerRadius || 0}
                        shadowColor={el.shadowColor}
                        shadowBlur={el.shadowBlur}
                        shadowOffsetX={el.shadowOffsetX}
                        shadowOffsetY={el.shadowOffsetY}
                    />
                );

            case "circle":
                return (
                    <Circle
                        key={el.id}
                        {...common}
                        x={el.x + el.width / 2}
                        y={el.y + el.height / 2}
                        radius={el.width / 2}
                        fill={el.fill || "#8b5cf6"}
                        stroke={el.stroke}
                        strokeWidth={el.strokeWidth || 0}
                    />
                );

            case "line":
                return (
                    <Line
                        key={el.id}
                        {...common}
                        x={el.x} y={el.y}
                        points={[0, 0, el.width, el.height]}
                        stroke={el.stroke || "#64748b"}
                        strokeWidth={el.strokeWidth || 2}
                        lineCap={el.lineCap || "round"}
                    />
                );

            case "image":
                return (
                    <ImageEl
                        key={el.id}
                        {...common}
                        el={el}
                        x={el.x} y={el.y}
                        width={el.width} height={el.height}
                    />
                );

            default:
                return null;
        }
    };

    const cw = canvasSettings.width;
    const ch = canvasSettings.height;
    const GRID = 40;

    return (
        <div
            ref={containerRef}
            className="flex-1 overflow-hidden canvas-bg relative"
            style={{ cursor: isDragging ? "grabbing" : "default" }}
            onClick={(e) => {
                if (e.target === containerRef.current) selectElement(null);
            }}
        >
            {/* Zoom info */}
            <div className="absolute bottom-4 right-4 z-10 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg text-xs font-mono text-slate-400 border border-white/[0.08] shadow-lg">
                {Math.round(scale * 100)}%
            </div>

            {/* Zoom controls */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-md rounded-xl border border-white/[0.08] shadow-lg px-2 py-1.5">
                <button onClick={() => setScale(s => Math.max(0.1, s / 1.1))} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/[0.08] text-slate-400 hover:text-white font-bold text-lg transition-colors">−</button>
                <button onClick={fitView} className="px-3 h-7 text-xs font-bold text-slate-500 hover:text-indigo-400 transition-colors">Fit</button>
                <button onClick={() => setScale(s => Math.min(5, s * 1.1))} className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/[0.08] text-slate-400 hover:text-white font-bold text-lg transition-colors">+</button>
            </div>

            <Stage
                ref={stageRef}
                width={containerRef.current?.clientWidth || 800}
                height={containerRef.current?.clientHeight || 600}
                scaleX={scale}
                scaleY={scale}
                x={position.x}
                y={position.y}
                onMouseDown={(e: any) => {
                    if (e.target === e.target.getStage()) selectElement(null);
                }}
            >
                <Layer>
                    {/* Canvas background */}
                    <Rect
                        x={0} y={0}
                        width={cw} height={ch}
                        fill={canvasSettings.backgroundColor}
                        shadowColor="rgba(0,0,0,0.15)"
                        shadowBlur={20}
                        shadowOffsetX={0}
                        shadowOffsetY={4}
                    />

                    {/* Grid */}
                    {canvasSettings.showGrid && Array.from({ length: Math.floor(cw / GRID) + 1 }).map((_, i) => (
                        <Line key={`vg${i}`} points={[i * GRID, 0, i * GRID, ch]} stroke="#e2e8f080" strokeWidth={1} />
                    ))}
                    {canvasSettings.showGrid && Array.from({ length: Math.floor(ch / GRID) + 1 }).map((_, i) => (
                        <Line key={`hg${i}`} points={[0, i * GRID, cw, i * GRID]} stroke="#e2e8f080" strokeWidth={1} />
                    ))}

                    {/* Canvas elements */}
                    {elements.map(renderElement)}

                    {/* Snap guides */}
                    {guides.map((g, i) => g.type === "v"
                        ? <Line key={i} points={[g.pos, 0, g.pos, ch]} stroke="#6366f1" strokeWidth={1} dash={[4, 4]} />
                        : <Line key={i} points={[0, g.pos, cw, g.pos]} stroke="#6366f1" strokeWidth={1} dash={[4, 4]} />
                    )}

                    {/* Transformer */}
                    <Transformer
                        ref={transformerRef}
                        boundBoxFunc={(oldBox: any, newBox: any) => {
                            if (newBox.width < 5 || newBox.height < 5) return oldBox;
                            return newBox;
                        }}
                        anchorStyleFunc={(anchor: any) => {
                            anchor.cornerRadius(3);
                            anchor.fill("#6366f1");
                            anchor.stroke("#fff");
                            anchor.strokeWidth(1.5);
                        }}
                        borderStroke="#6366f1"
                        borderStrokeWidth={1.5}
                    />
                </Layer>
            </Stage>
        </div>
    );
}
