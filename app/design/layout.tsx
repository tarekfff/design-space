"use client";

import { DesignSpaceProvider } from "@/contexts/DesignSpaceContext";

export default function DesignLayout({ children }: { children: React.ReactNode }) {
    return (
        <DesignSpaceProvider>
            {children}
        </DesignSpaceProvider>
    );
}
