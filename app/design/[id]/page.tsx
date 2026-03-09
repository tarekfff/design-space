"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useDesignSpace } from "@/contexts/DesignSpaceContext";
import dynamic from "next/dynamic";
const CanvasStage = dynamic(() => import("@/components/editor/CanvasStage"), { ssr: false });
import LeftPanel from "@/components/editor/LeftPanel";
import RightPanel from "@/components/editor/RightPanel";
import TopBar from "@/components/editor/TopBar";

function EditorContent() {
    const { id } = useParams<{ id: string }>();
    const { loadDesignSpace, designSpaces, setCurrentDesignSpaceId, setElements, isDirty } = useDesignSpace();

    useEffect(() => {
        if (id && designSpaces.length > 0) {
            const exists = designSpaces.find(d => d.id === id);
            if (exists) {
                loadDesignSpace(id);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, designSpaces.length]);

    // Warn on unsaved changes
    useEffect(() => {
        const handle = (e: BeforeUnloadEvent) => {
            if (isDirty) { e.preventDefault(); e.returnValue = ""; }
        };
        window.addEventListener("beforeunload", handle);
        return () => window.removeEventListener("beforeunload", handle);
    }, [isDirty]);

    return (
        <div className="h-screen flex flex-col overflow-hidden bg-[#0f0f14]">
            <TopBar />
            <div className="flex flex-1 overflow-hidden">
                <LeftPanel />
                <CanvasStage />
                <RightPanel />
            </div>
        </div>
    );
}

export default function DesignEditorPage() {
    return <EditorContent />;
}
