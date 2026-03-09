"use client";

import React, {
    createContext, useContext, useState, ReactNode,
    useCallback, useEffect, useRef
} from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ElementType = "text" | "image" | "rect" | "circle" | "line" | "path";

export interface CanvasElement {
    id: string;
    type: ElementType;
    x: number;
    y: number;
    width: number;
    height: number;
    text?: string;
    fontSize?: number;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    src?: string;
    draggable?: boolean;
    rotation?: number;
    fontFamily?: string;
    fontStyle?: string;
    fontWeight?: string;
    textDecoration?: string;
    align?: "left" | "center" | "right";
    verticalAlign?: "top" | "middle" | "bottom";
    lineHeight?: number;
    padding?: number;
    letterSpacing?: number;
    opacity?: number;
    cornerRadius?: number;
    shadowColor?: string;
    shadowBlur?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadowOpacity?: number;
    backgroundColor?: string;
    lineCap?: "butt" | "round" | "square";
    dash?: number[];
    dashEnabled?: boolean;
    variableName?: string;
}

export interface CanvasSettings {
    width: number;
    height: number;
    backgroundColor: string;
    showGrid: boolean;
    name: string;
    preset: string;
}

export interface DesignSpace {
    id: string;
    name: string;
    elements: CanvasElement[];
    settings: CanvasSettings;
    createdAt: string;
    updatedAt: string;
    thumbnail?: string;
}

interface DesignSpaceContextType {
    // Canvas elements
    elements: CanvasElement[];
    selectedId: string | null;
    canvasSettings: CanvasSettings;
    addElement: (element: Omit<CanvasElement, "id" | "draggable">) => void;
    updateElement: (id: string, updates: Partial<CanvasElement>) => void;
    deleteElement: (id: string) => void;
    duplicateElement: (id: string) => void;
    copyElement: (id: string) => void;
    pasteElement: () => void;
    selectElement: (id: string | null) => void;
    clearSelection: () => void;
    updateCanvasSettings: (settings: Partial<CanvasSettings>) => void;
    bringForward: (id: string) => void;
    sendBackward: (id: string) => void;
    reorderElements: (startIndex: number, endIndex: number) => void;
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    isDirty: boolean;

    // Design spaces list
    designSpaces: DesignSpace[];
    currentDesignSpaceId: string | null;
    saveDesignSpace: (thumbnail?: string) => void;
    deleteDesignSpace: (id: string) => void;
    loadDesignSpace: (id: string) => void;
    createDesignSpace: (opts: { name: string; width: number; height: number; preset: string }) => string;
    setElements: (els: CanvasElement[]) => void;
    setCurrentDesignSpaceId: (id: string | null) => void;

    // Konva stage ref (for export)
    stageRef: React.RefObject<any> | null;
    setStageRef: (ref: React.RefObject<any>) => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const DesignSpaceContext = createContext<DesignSpaceContextType | undefined>(undefined);

const STORAGE_KEY = "design-spaces-v1";

function loadFromStorage(): DesignSpace[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveToStorage(spaces: DesignSpace[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(spaces));
    } catch { }
}

export function DesignSpaceProvider({ children }: { children: ReactNode }) {
    const [elements, setElementsState] = useState<CanvasElement[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [clipboard, setClipboard] = useState<CanvasElement | null>(null);
    const [canvasSettings, setCanvasSettings] = useState<CanvasSettings>({
        width: 1080,
        height: 1080,
        backgroundColor: "#ffffff",
        showGrid: false,
        name: "Untitled Design",
        preset: "custom",
    });
    const [designSpaces, setDesignSpaces] = useState<DesignSpace[]>([]);
    const [currentDesignSpaceId, setCurrentDesignSpaceId] = useState<string | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [stageRef, setStageRefState] = useState<React.RefObject<any> | null>(null);

    // History
    const [past, setPast] = useState<CanvasElement[][]>([]);
    const [future, setFuture] = useState<CanvasElement[][]>([]);

    // Load from localStorage on mount
    useEffect(() => {
        const spaces = loadFromStorage();
        setDesignSpaces(spaces);
    }, []);

    const pushToHistory = useCallback((newElements: CanvasElement[]) => {
        setPast(prev => [...prev, elements]);
        setFuture([]);
        setElementsState(newElements);
    }, [elements]);

    const setElements = useCallback((els: CanvasElement[]) => {
        setElementsState(els);
        setPast([]);
        setFuture([]);
    }, []);

    const addElement = useCallback((element: Omit<CanvasElement, "id" | "draggable">) => {
        const newEl: CanvasElement = {
            ...element,
            id: Date.now().toString(),
            draggable: true,
        };
        pushToHistory([...elements, newEl]);
        setSelectedId(newEl.id);
        setIsDirty(true);
    }, [elements, pushToHistory]);

    const updateElement = useCallback((id: string, updates: Partial<CanvasElement>) => {
        const newEls = elements.map(el => el.id === id ? { ...el, ...updates } : el);
        pushToHistory(newEls);
        setIsDirty(true);
    }, [elements, pushToHistory]);

    const deleteElement = useCallback((id: string) => {
        const newEls = elements.filter(el => el.id !== id);
        pushToHistory(newEls);
        setIsDirty(true);
        if (selectedId === id) setSelectedId(null);
    }, [elements, pushToHistory, selectedId]);

    const duplicateElement = useCallback((id: string) => {
        const el = elements.find(e => e.id === id);
        if (el) {
            const newEl = { ...el, id: Date.now().toString(), x: el.x + 20, y: el.y + 20 };
            pushToHistory([...elements, newEl]);
            setSelectedId(newEl.id);
            setIsDirty(true);
        }
    }, [elements, pushToHistory]);

    const copyElement = useCallback((id: string) => {
        const el = elements.find(e => e.id === id);
        if (el) setClipboard({ ...el });
    }, [elements]);

    const pasteElement = useCallback(() => {
        if (clipboard) {
            const newEl = { ...clipboard, id: Date.now().toString(), x: clipboard.x + 20, y: clipboard.y + 20 };
            pushToHistory([...elements, newEl]);
            setSelectedId(newEl.id);
            setIsDirty(true);
        }
    }, [clipboard, elements, pushToHistory]);

    const bringForward = useCallback((id: string) => {
        const idx = elements.findIndex(e => e.id === id);
        if (idx < elements.length - 1) {
            const newEls = [...elements];
            [newEls[idx], newEls[idx + 1]] = [newEls[idx + 1], newEls[idx]];
            pushToHistory(newEls);
        }
    }, [elements, pushToHistory]);

    const sendBackward = useCallback((id: string) => {
        const idx = elements.findIndex(e => e.id === id);
        if (idx > 0) {
            const newEls = [...elements];
            [newEls[idx], newEls[idx - 1]] = [newEls[idx - 1], newEls[idx]];
            pushToHistory(newEls);
        }
    }, [elements, pushToHistory]);

    const reorderElements = useCallback((startIndex: number, endIndex: number) => {
        const newEls = [...elements];
        const [removed] = newEls.splice(startIndex, 1);
        newEls.splice(endIndex, 0, removed);
        pushToHistory(newEls);
    }, [elements, pushToHistory]);

    const undo = useCallback(() => {
        if (past.length === 0) return;
        const prev = past[past.length - 1];
        setFuture(f => [elements, ...f]);
        setPast(past.slice(0, -1));
        setElementsState(prev);
    }, [past, elements]);

    const redo = useCallback(() => {
        if (future.length === 0) return;
        const next = future[0];
        setPast(p => [...p, elements]);
        setFuture(future.slice(1));
        setElementsState(next);
    }, [future, elements]);

    const saveDesignSpace = useCallback((thumbnail?: string) => {
        if (!currentDesignSpaceId) return;
        const now = new Date().toISOString();
        const updated: DesignSpace = {
            id: currentDesignSpaceId,
            name: canvasSettings.name,
            elements,
            settings: canvasSettings,
            createdAt: designSpaces.find(d => d.id === currentDesignSpaceId)?.createdAt || now,
            updatedAt: now,
            thumbnail,
        };
        const newSpaces = designSpaces.map(d => d.id === currentDesignSpaceId ? updated : d);
        setDesignSpaces(newSpaces);
        saveToStorage(newSpaces);
        setIsDirty(false);
    }, [currentDesignSpaceId, canvasSettings, elements, designSpaces]);

    const deleteDesignSpace = useCallback((id: string) => {
        const newSpaces = designSpaces.filter(d => d.id !== id);
        setDesignSpaces(newSpaces);
        saveToStorage(newSpaces);
        if (currentDesignSpaceId === id) setCurrentDesignSpaceId(null);
    }, [designSpaces, currentDesignSpaceId]);

    const loadDesignSpace = useCallback((id: string) => {
        const space = designSpaces.find(d => d.id === id);
        if (space) {
            setElements(space.elements || []);
            setCanvasSettings(space.settings);
            setSelectedId(null);
            setCurrentDesignSpaceId(id);
            setIsDirty(false);
        }
    }, [designSpaces, setElements]);

    const createDesignSpace = useCallback((opts: { name: string; width: number; height: number; preset: string }): string => {
        const id = Date.now().toString();
        const now = new Date().toISOString();
        const newSpace: DesignSpace = {
            id,
            name: opts.name,
            elements: [],
            settings: {
                width: opts.width,
                height: opts.height,
                backgroundColor: "#ffffff",
                showGrid: false,
                name: opts.name,
                preset: opts.preset,
            },
            createdAt: now,
            updatedAt: now,
        };
        const newSpaces = [newSpace, ...designSpaces];
        setDesignSpaces(newSpaces);
        saveToStorage(newSpaces);
        return id;
    }, [designSpaces]);

    return (
        <DesignSpaceContext.Provider value={{
            elements, selectedId, canvasSettings,
            addElement, updateElement, deleteElement, duplicateElement,
            copyElement, pasteElement,
            selectElement: setSelectedId,
            clearSelection: () => setSelectedId(null),
            updateCanvasSettings: (s) => { setCanvasSettings(p => ({ ...p, ...s })); setIsDirty(true); },
            bringForward, sendBackward, reorderElements,
            undo, redo, canUndo: past.length > 0, canRedo: future.length > 0, isDirty,
            designSpaces, currentDesignSpaceId, saveDesignSpace, deleteDesignSpace,
            loadDesignSpace, createDesignSpace,
            setElements, setCurrentDesignSpaceId,
            stageRef, setStageRef: setStageRefState,
        }}>
            {children}
        </DesignSpaceContext.Provider>
    );
}

export const useDesignSpace = () => {
    const ctx = useContext(DesignSpaceContext);
    if (!ctx) throw new Error("useDesignSpace must be used within DesignSpaceProvider");
    return ctx;
};
