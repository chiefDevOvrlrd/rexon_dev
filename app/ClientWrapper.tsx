'use client';

import { useState, useEffect } from "react";
import LoadingScreen from "@/components/loading-screen/LoadingScreen";
import NavBar from "@/components/nav-bar/NavBar";
import AlfredChat from "@/components/alfred/AlfredChat";
import { ChatProvider } from "@/components/context/ChatContext";

export default function ClientWrapper({children}: {children: React.ReactNode}) {
    const [animateUp, setAnimateUp] = useState(false)
    const [skipSplash, setSkipSplash] = useState(false)

    useEffect(() => {
        let seen = false;
        try {
            seen = sessionStorage.getItem('rexon_splash') === '1';
        } catch {}
        if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setSkipSplash(true);
            setAnimateUp(true);
            return;
        }
        const timeout = setTimeout(() => {
            setAnimateUp(true);
            try { sessionStorage.setItem('rexon_splash', '1'); } catch {}
        }, 1500)
        return() => clearTimeout(timeout);
    }, [])

    // keep the page still while the splash covers it
    useEffect(() => {
        document.documentElement.style.overflow = animateUp ? '' : 'hidden';
        return () => { document.documentElement.style.overflow = ''; };
    }, [animateUp])

    return(
        <ChatProvider>
            {!skipSplash && <LoadingScreen animateUp={animateUp}/>}
            {/* before the page content so keyboard users reach the nav first */}
            {animateUp && <NavBar />}
            {/*
              The page is rendered from the very first paint (so search engines and
              link previews get real HTML), with the splash laid over it. The key
              remounts it when the splash ends, so the page's entrance animations
              play fresh right after the splash, exactly as before.
            */}
            <div key={animateUp ? 'live' : 'splash-cover'}>
                {children}
            </div>
            {
                animateUp && (
                    <AlfredChat />
                )
            }
        </ChatProvider>
    )
}
