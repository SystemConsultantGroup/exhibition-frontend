"use client";

import { useCallback, useEffect, useRef } from "react";

type NoticeContentFrameProps = {
    title: string;
    className?: string;
    srcDoc: string;
};

export default function NoticeContentFrame({
    title,
    className,
    srcDoc,
}: NoticeContentFrameProps) {
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const observerRef = useRef<ResizeObserver | null>(null);

    const resizeFrame = useCallback(() => {
        const iframe = iframeRef.current;
        if (!iframe) {
            return;
        }

        const doc = iframe.contentDocument;
        if (!doc) {
            return;
        }

        const body = doc.body;
        const html = doc.documentElement;
        const nextHeight = Math.max(
            body?.scrollHeight ?? 0,
            body?.offsetHeight ?? 0,
            html?.scrollHeight ?? 0,
            html?.offsetHeight ?? 0,
        );

        iframe.style.height = `${nextHeight}px`;
    }, []);

    const handleLoad = useCallback(() => {
        resizeFrame();

        const iframe = iframeRef.current;
        const doc = iframe?.contentDocument;

        observerRef.current?.disconnect();
        observerRef.current = null;

        if (!doc) {
            return;
        }

        const observer = new ResizeObserver(() => {
            resizeFrame();
        });

        if (doc.documentElement) {
            observer.observe(doc.documentElement);
        }

        if (doc.body) {
            observer.observe(doc.body);
        }

        observerRef.current = observer;
    }, [resizeFrame]);

    useEffect(() => {
        const onWindowResize = () => {
            resizeFrame();
        };

        window.addEventListener("resize", onWindowResize);

        return () => {
            window.removeEventListener("resize", onWindowResize);
            observerRef.current?.disconnect();
            observerRef.current = null;
        };
    }, [resizeFrame]);

    return (
        <iframe
            ref={iframeRef}
            title={title}
            className={className}
            sandbox="allow-same-origin"
            scrolling="no"
            srcDoc={srcDoc}
            onLoad={handleLoad}
        />
    );
}
