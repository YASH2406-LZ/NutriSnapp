"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, Dumbbell, Apple, Activity, RefreshCw } from "lucide-react";
import { useGlobalStore } from "@/store/useGlobalStore";

interface Message {
    id: string;
    role: "user" | "coach";
    content: string;
    timestamp: Date;
}

const QUICK_PROMPTS = [
    { icon: <Apple size={16} />, text: "What should I eat for recovery?" },
    { icon: <Dumbbell size={16} />, text: "Give me a 15-min core workout." },
    { icon: <Activity size={16} />, text: "How can I improve my sleep?" },
];

export default function AICoachPage() {
    const { user } = useGlobalStore();

    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "coach",
            content: `Hi ${user?.firstName || "there"}! I'm your NutriSnap AI Coach. How can I help you crush your goals today?`,
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async (text: string = input) => {
        if (!text.trim() || isLoading) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content: text.trim(),
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            // Call our new API route
            const res = await fetch("/api/ai-coach", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMsg.content,
                    context: {
                        goal: user?.goal,
                        weight: user?.weightKg,
                        level: user?.activityLevel
                    }
                })
            });

            if (!res.ok) throw new Error("Failed to fetch response");

            const data = await res.json();

            const coachMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: "coach",
                content: data.reply,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, coachMsg]);
        } catch (error) {
            console.error("AI Coach error:", error);
            // Fallback error message
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "coach",
                content: "I'm having a little trouble connecting to my brain right now. Please try asking again in a moment!",
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
            // Refocus input
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] max-h-[calc(100vh-80px)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-6 border-b border-white/[0.06] flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#B8FF3C]/10 border border-[#B8FF3C]/20 flex items-center justify-center shadow-[0_0_15px_rgba(184,255,60,0.1)]">
                        <Sparkles size={24} className="text-[#B8FF3C]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tight">AI Coach</h1>
                        <p className="text-sm text-slate-400 font-medium">Your personal 24/7 fitness expert</p>
                    </div>
                </div>
                <button
                    onClick={() => setMessages([messages[0]])}
                    className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all tooltip-trigger"
                    title="Clear Conversation"
                >
                    <RefreshCw size={18} />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto py-6 space-y-6 scrollbar-none pr-2">
                {messages.map((msg, i) => (
                    <div
                        key={msg.id}
                        className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                    >
                        {/* Avatar */}
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg ${msg.role === "coach"
                            ? "bg-gradient-to-br from-[#1A2610] to-[#0A0A0F] border border-[#B8FF3C]/20"
                            : "bg-white/10 border border-white/5"
                            }`}>
                            {msg.role === "coach" ? (
                                <Sparkles size={18} className="text-[#B8FF3C]" />
                            ) : (
                                <User size={18} className="text-white/60" />
                            )}
                        </div>

                        {/* Bubble */}
                        <div className={`max-w-[80%] lg:max-w-[70%] ${msg.role === "user" ? "flex flex-col items-end" : "flex flex-col items-start"
                            }`}>
                            <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === "coach"
                                ? "bg-[#13131A] text-slate-300 border border-white/5 rounded-tl-sm shadow-xl"
                                : "bg-gradient-to-r from-[#B8FF3C] to-[#9EE12D] text-[#0A0A0F] font-medium rounded-tr-sm shadow-[0_4px_15px_rgba(184,255,60,0.15)]"
                                }`}>
                                {msg.content}
                            </div>
                            <span className="text-[10px] text-slate-500 font-medium mt-1.5 px-1 uppercase tracking-wider">
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Loading Indicator */}
                {isLoading && (
                    <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1A2610] to-[#0A0A0F] border border-[#B8FF3C]/20 flex items-center justify-center flex-shrink-0 shadow-lg">
                            <Sparkles size={18} className="text-[#B8FF3C]" />
                        </div>
                        <div className="bg-[#13131A] border border-white/5 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-1.5 shadow-xl h-[48px]">
                            <div className="w-1.5 h-1.5 bg-[#B8FF3C]/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <div className="w-1.5 h-1.5 bg-[#B8FF3C]/80 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <div className="w-1.5 h-1.5 bg-[#B8FF3C] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="pt-4 flex-shrink-0">
                {/* Quick Prompts */}
                {messages.length < 3 && !isLoading && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {QUICK_PROMPTS.map((prompt, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(prompt.text)}
                                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#13131A] border border-white/5 hover:border-[#B8FF3C]/30 hover:bg-[#1A2610] text-xs font-medium text-slate-300 transition-all"
                            >
                                <span className="text-[#B8FF3C]/70">{prompt.icon}</span>
                                {prompt.text}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input Box */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#B8FF3C]/10 to-transparent rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <div className="relative flex items-center bg-[#13131A] border border-white/10 focus-within:border-[#B8FF3C]/40 rounded-2xl px-2 py-2 transition-all shadow-lg">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Ask about macros, workouts, or recipes..."
                            className="flex-1 bg-transparent border-none text-white text-sm placeholder:text-slate-500 px-4 py-2.5 focus:outline-none"
                            disabled={isLoading}
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || isLoading}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${input.trim() && !isLoading
                                ? "bg-[#B8FF3C] text-[#0A0A0F] shadow-[0_0_15px_rgba(184,255,60,0.3)] hover:scale-105 active:scale-95"
                                : "bg-white/5 text-slate-500 cursor-not-allowed"
                                }`}
                        >
                            <Send size={16} className={input.trim() && !isLoading ? "ml-1" : ""} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
