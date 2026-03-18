"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Sparkles, User, Dumbbell, Apple, Activity, RefreshCw, Moon, Flame, Brain, Salad } from "lucide-react";
import { useGlobalStore } from "@/store/useGlobalStore";

interface Message {
    id: string;
    role: "user" | "coach";
    content: string;
    timestamp: Date;
}

const QUICK_PROMPTS = [
    { icon: <Apple size={15} />, text: "What should I eat for recovery?", color: "from-green-500/20 to-emerald-500/10" },
    { icon: <Dumbbell size={15} />, text: "Give me a 15-min core workout.", color: "from-blue-500/20 to-indigo-500/10" },
    { icon: <Moon size={15} />, text: "How can I improve my sleep?", color: "from-purple-500/20 to-violet-500/10" },
    { icon: <Flame size={15} />, text: "Best fat-burning exercises?", color: "from-orange-500/20 to-red-500/10" },
    { icon: <Salad size={15} />, text: "Plan a high-protein meal.", color: "from-lime-500/20 to-green-500/10" },
    { icon: <Brain size={15} />, text: "Tips to stay motivated.", color: "from-pink-500/20 to-rose-500/10" },
];

/* ── Simple Markdown-ish renderer ─────────────────────────────────────────── */
function FormattedContent({ text }: { text: string }) {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];

    lines.forEach((line, i) => {
        const trimmed = line.trim();

        // Bold headers: **text**
        if (trimmed.startsWith("**") && trimmed.endsWith("**")) {
            elements.push(
                <p key={i} className="font-bold text-white mt-3 mb-1 first:mt-0">
                    {trimmed.replace(/\*\*/g, "")}
                </p>
            );
            return;
        }

        // Numbered list items
        const numMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
        if (numMatch) {
            const content = numMatch[2].replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>');
            elements.push(
                <div key={i} className="flex gap-2.5 items-start py-0.5 pl-1">
                    <span className="text-[#B8FF3C] font-bold text-xs mt-0.5 min-w-[18px]">{numMatch[1]}.</span>
                    <span dangerouslySetInnerHTML={{ __html: content }} />
                </div>
            );
            return;
        }

        // Bullet list items
        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
            const content = trimmed.slice(2).replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>');
            elements.push(
                <div key={i} className="flex gap-2.5 items-start py-0.5 pl-1">
                    <span className="text-[#B8FF3C] mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B8FF3C]/60 flex-shrink-0" />
                    <span dangerouslySetInnerHTML={{ __html: content }} />
                </div>
            );
            return;
        }

        // Empty lines become spacing
        if (trimmed === "") {
            elements.push(<div key={i} className="h-2" />);
            return;
        }

        // Regular paragraph with inline bold
        const content = trimmed.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white">$1</strong>');
        elements.push(
            <p key={i} dangerouslySetInnerHTML={{ __html: content }} />
        );
    });

    return <div className="space-y-0.5">{elements}</div>;
}

export default function AICoachPage() {
    const { user } = useGlobalStore();

    const [messages, setMessages] = useState<Message[]>([
        {
            id: "welcome",
            role: "coach",
            content: `Hey ${user?.firstName || "there"}! 👋 I'm your NutriSnap AI Coach — powered by Google Gemini.\n\nI can help you with **nutrition plans**, **workout routines**, **recovery tips**, and more. What's on your mind today?`,
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading, scrollToBottom]);

    const handleSend = async (text: string = input) => {
        if (!text.trim() || isLoading) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content: text.trim(),
            timestamp: new Date()
        };

        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput("");
        setIsLoading(true);

        try {
            // Send chat history (excluding welcome message) for context
            const history = updatedMessages
                .filter(m => m.id !== "welcome")
                .map(m => ({ role: m.role, content: m.content }));

            const res = await fetch("/api/ai-coach", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMsg.content,
                    history: history.slice(0, -1), // Send all except the current message (that's sent separately)
                    context: {
                        goal: user?.goal,
                        weight: user?.weightKg,
                        level: user?.activityLevel,
                        calories: user?.targetCalories,
                        protein: user?.targetProtein,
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
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: "coach",
                content: "I'm having a little trouble connecting right now. Please try asking again in a moment! 🤖",
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    };

    const handleClearChat = () => {
        setMessages([{
            id: "welcome",
            role: "coach",
            content: `Hey ${user?.firstName || "there"}! 👋 Fresh start — I'm ready. What would you like to work on?`,
            timestamp: new Date()
        }]);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-80px)] max-h-[calc(100vh-80px)] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-white/[0.06] flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B8FF3C]/20 to-[#10b981]/10 border border-[#B8FF3C]/20 flex items-center justify-center shadow-[0_0_20px_rgba(184,255,60,0.1)]">
                            <Sparkles size={22} className="text-[#B8FF3C]" />
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#0A0A0F] animate-pulse" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tight">AI Coach</h1>
                        <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                            Powered by Gemini AI • Always online
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleClearChat}
                    className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all text-xs font-medium"
                    title="Clear Conversation"
                >
                    <RefreshCw size={14} />
                    <span className="hidden sm:inline">New Chat</span>
                </button>
            </div>

            {/* Chat Area */}
            <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-6 space-y-5 scrollbar-none pr-2">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""} animate-[fadeSlide_0.3s_ease-out]`}
                    >
                        {/* Avatar */}
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg mt-0.5 ${msg.role === "coach"
                            ? "bg-gradient-to-br from-[#1A2610] to-[#0A0A0F] border border-[#B8FF3C]/20"
                            : "bg-gradient-to-br from-white/15 to-white/5 border border-white/10"
                            }`}>
                            {msg.role === "coach" ? (
                                <Sparkles size={16} className="text-[#B8FF3C]" />
                            ) : (
                                <User size={16} className="text-white/60" />
                            )}
                        </div>

                        {/* Bubble */}
                        <div className={`max-w-[85%] lg:max-w-[75%] ${msg.role === "user" ? "flex flex-col items-end" : "flex flex-col items-start"}`}>
                            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === "coach"
                                ? "bg-[#13131A] text-slate-300 border border-white/[0.06] rounded-tl-md shadow-xl"
                                : "bg-gradient-to-r from-[#B8FF3C] to-[#9EE12D] text-[#0A0A0F] font-medium rounded-tr-md shadow-[0_4px_15px_rgba(184,255,60,0.15)]"
                                }`}>
                                {msg.role === "coach" ? (
                                    <FormattedContent text={msg.content} />
                                ) : (
                                    msg.content
                                )}
                            </div>
                            <span className="text-[10px] text-slate-600 font-medium mt-1 px-1 tracking-wider">
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Loading Indicator */}
                {isLoading && (
                    <div className="flex gap-3 animate-[fadeSlide_0.3s_ease-out]">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1A2610] to-[#0A0A0F] border border-[#B8FF3C]/20 flex items-center justify-center flex-shrink-0 shadow-lg">
                            <Sparkles size={16} className="text-[#B8FF3C] animate-spin" style={{ animationDuration: "3s" }} />
                        </div>
                        <div className="bg-[#13131A] border border-white/[0.06] rounded-2xl rounded-tl-md px-5 py-4 flex items-center gap-2 shadow-xl">
                            <div className="flex items-center gap-1">
                                <div className="w-1.5 h-1.5 bg-[#B8FF3C]/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                <div className="w-1.5 h-1.5 bg-[#B8FF3C]/70 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                <div className="w-1.5 h-1.5 bg-[#B8FF3C] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                            </div>
                            <span className="text-xs text-slate-500 ml-1">Thinking...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="pt-3 flex-shrink-0">
                {/* Quick Prompts */}
                {messages.length < 3 && !isLoading && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {QUICK_PROMPTS.map((prompt, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(prompt.text)}
                                className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r ${prompt.color} border border-white/[0.06] hover:border-[#B8FF3C]/30 hover:scale-[1.02] text-xs font-medium text-slate-300 transition-all duration-200 active:scale-95`}
                            >
                                <span className="text-[#B8FF3C]/80">{prompt.icon}</span>
                                {prompt.text}
                            </button>
                        ))}
                    </div>
                )}

                {/* Input Box */}
                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#B8FF3C]/10 via-[#10b981]/5 to-transparent rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    <div className="relative flex items-center bg-[#13131A] border border-white/10 focus-within:border-[#B8FF3C]/40 rounded-2xl px-2 py-1.5 transition-all duration-300 shadow-lg">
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
                            placeholder="Ask about nutrition, workouts, or wellness..."
                            className="flex-1 bg-transparent border-none text-white text-sm placeholder:text-slate-500 px-4 py-2.5 focus:outline-none"
                            disabled={isLoading}
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || isLoading}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${input.trim() && !isLoading
                                ? "bg-[#B8FF3C] text-[#0A0A0F] shadow-[0_0_20px_rgba(184,255,60,0.25)] hover:shadow-[0_0_30px_rgba(184,255,60,0.4)] hover:scale-105 active:scale-95"
                                : "bg-white/5 text-slate-500 cursor-not-allowed"
                                }`}
                        >
                            <Send size={16} className={input.trim() && !isLoading ? "ml-0.5" : ""} />
                        </button>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-[10px] text-slate-600 mt-2 font-medium">
                    AI Coach powered by Google Gemini • Responses are AI-generated, not medical advice
                </p>
            </div>
        </div>
    );
}
