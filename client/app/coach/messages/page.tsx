"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "@/contexts/SocketContext";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search, Send, ChevronLeft, User, MessageSquare, UserPlus,
    Smile, Paperclip, MoreVertical, Check, CheckCheck, Sparkles,
    UtensilsCrossed, CalendarClock, Circle
} from "lucide-react";
import InviteClientModal from "@/components/shared/InviteClientModal";

/* ─────────────────────────────── TYPES ─────────────────────────────── */
interface MockMember {
    id: string;
    name: string;
    avatar: null;
    online: boolean;
    lastMessage: string;
    lastMessageTime: string;
    unread: number;
    messages: MockMessage[];
}

interface MockMessage {
    id: string;
    from: "coach" | "member";
    text: string;
    time: string;
    read: boolean;
}

/* ──────────────────────────── MOCK DATA ──────────────────────────── */
const MOCK_MEMBERS: MockMember[] = [
    {
        id: "1", name: "Aarav Mehta", avatar: null, online: true,
        lastMessage: "Much better than last week. I felt strong throughout.",
        lastMessageTime: "11:02 AM", unread: 3,
        messages: [
            { id: "m1", from: "member", text: "Hi Coach, I had a great HIIT session today!", time: "10:30 AM", read: true },
            { id: "m2", from: "coach", text: "Amazing work Aarav! How was your heart rate recovery?", time: "10:45 AM", read: true },
            { id: "m3", from: "member", text: "Much better than last week. I felt strong throughout.", time: "11:02 AM", read: true },
            { id: "m4", from: "member", text: "Can we increase the intensity next week?", time: "11:05 AM", read: false },
            { id: "m5", from: "member", text: "Also, should I adjust my diet?", time: "11:06 AM", read: false },
            { id: "m6", from: "member", text: "Looking forward to the new plan!", time: "11:08 AM", read: false },
        ]
    },
    {
        id: "2", name: "Priya Sharma", avatar: null, online: true,
        lastMessage: "That would be great, thank you!",
        lastMessageTime: "2:35 PM", unread: 1,
        messages: [
            { id: "m7", from: "member", text: "Coach, I'm struggling with my bench press form.", time: "2:15 PM", read: true },
            { id: "m8", from: "coach", text: "No worries Priya! Let's schedule a form-check video call this week.", time: "2:30 PM", read: true },
            { id: "m9", from: "member", text: "That would be great, thank you!", time: "2:35 PM", read: false },
        ]
    },
    {
        id: "3", name: "Liam Chen", avatar: null, online: false,
        lastMessage: "Remember to taper next week. Hydration is key 🏃",
        lastMessageTime: "9:20 AM", unread: 0,
        messages: [
            { id: "m10", from: "coach", text: "Liam, your mileage is looking great this week!", time: "9:00 AM", read: true },
            { id: "m11", from: "member", text: "Thanks! I managed 42 km total. Feeling ready for race day.", time: "9:15 AM", read: true },
            { id: "m12", from: "coach", text: "Remember to taper next week. Hydration is key 🏃", time: "9:20 AM", read: true },
        ]
    },
    {
        id: "4", name: "Sofia Rodriguez", avatar: null, online: true,
        lastMessage: "Getting better! I can almost touch my toes now 😄",
        lastMessageTime: "4:20 PM", unread: 2,
        messages: [
            { id: "m13", from: "coach", text: "Sofia, how's the stretching routine going?", time: "4:00 PM", read: true },
            { id: "m14", from: "member", text: "Getting better! I can almost touch my toes now 😄", time: "4:20 PM", read: false },
            { id: "m15", from: "member", text: "Do you have any tips for hip flexors?", time: "4:22 PM", read: false },
        ]
    },
    {
        id: "5", name: "Noah Johnson", avatar: null, online: false,
        lastMessage: "Perfect timing. I'll draft a new program for you this week.",
        lastMessageTime: "8:05 AM", unread: 0,
        messages: [
            { id: "m16", from: "member", text: "Coach! I hit my target weight this morning! 🎉", time: "7:30 AM", read: true },
            { id: "m17", from: "coach", text: "INCREDIBLE Noah! 18 kg down — you're a champion!", time: "7:45 AM", read: true },
            { id: "m18", from: "member", text: "I was thinking about starting muscle gain next. What do you think?", time: "8:00 AM", read: true },
            { id: "m19", from: "coach", text: "Perfect timing. I'll draft a new program for you this week.", time: "8:05 AM", read: true },
        ]
    },
    {
        id: "6", name: "Ananya Patel", avatar: null, online: true,
        lastMessage: "The Sunday meal prep has been a game changer.",
        lastMessageTime: "1:30 PM", unread: 0,
        messages: [
            { id: "m20", from: "coach", text: "Ananya, I've updated your meal plan with more iron-rich options.", time: "1:00 PM", read: true },
            { id: "m21", from: "member", text: "Thanks Coach! The Sunday meal prep has been a game changer.", time: "1:30 PM", read: true },
        ]
    },
];

const AI_SUGGESTIONS: Record<string, string> = {
    "1": "Great progress, Aarav! Let's bump the intensity by 10% this week. I'll adjust your meal plan to support the higher output — expect more protein and complex carbs.",
    "2": "Absolutely, Priya! I'll send you a video link for the form check. In the meantime, try dropping the weight by 15% and focus on slow negatives.",
    "3": "Your consistency has been outstanding, Liam. Let's keep the taper plan going and I'll share a race-day hydration strategy.",
    "4": "For hip flexors, try adding 90/90 hip switches and couch stretches to your daily routine. I'll add these to your program!",
    "5": "I'll have a progressive overload program ready by Friday. We'll start with a 3-day upper/lower split to ease into muscle gain.",
    "6": "So glad the meal prep is working! I'll add some new iron-rich recipes — spinach dal, lentil soup, and beetroot salad options.",
};

/* ──────────────────────────── HELPERS ──────────────────────────── */
function getInitials(name: string) {
    return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

function getAvatarHue(name: string) {
    const hues = [160, 200, 250, 280, 320, 40];
    return hues[name.charCodeAt(0) % hues.length];
}

/* ──────────────────────────── AVATAR ──────────────────────────── */
function Avatar({
    name,
    size = "md",
    online,
}: {
    name: string;
    size?: "sm" | "md" | "lg";
    online?: boolean;
}) {
    const hue = getAvatarHue(name);
    const initials = getInitials(name);
    const cls = {
        sm: "w-8 h-8 text-[10px] rounded-xl",
        md: "w-11 h-11 text-xs rounded-2xl",
        lg: "w-12 h-12 text-sm rounded-2xl",
    }[size];

    return (
        <div className="relative flex-shrink-0">
            <div
                className={`${cls} flex items-center justify-center font-black text-white shadow-lg`}
                style={{
                    background: `linear-gradient(135deg, hsl(${hue}, 60%, 45%), hsl(${hue + 30}, 50%, 35%))`,
                }}
            >
                {initials}
            </div>
            {online !== undefined && (
                <span
                    className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-[#0D0D12] transition-colors ${
                        online ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.5)]" : "bg-slate-600"
                    }`}
                />
            )}
        </div>
    );
}

/* ──────────────────── MEMBERS SIDEBAR PANEL ──────────────────── */
function MembersPanel({
    members,
    selectedId,
    onSelect,
    search,
    onSearchChange,
}: {
    members: MockMember[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    search: string;
    onSearchChange: (v: string) => void;
}) {
    const filtered = members.filter((m) =>
        m.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#0D0D12]">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 flex-shrink-0">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#B8FF3C]/10 border border-[#B8FF3C]/20 flex items-center justify-center">
                        <MessageSquare size={14} className="text-[#B8FF3C]" />
                    </div>
                    <h2 className="text-base font-black text-white">Members</h2>
                </div>
                <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-2.5 py-1 rounded-lg">
                    {members.length}
                </span>
            </div>

            {/* Search */}
            <div className="px-4 py-3 flex-shrink-0">
                <div className="relative">
                    <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search members..."
                        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_3px_rgba(184,255,60,0.06)] transition-all duration-200"
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center mt-16 px-4 text-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                            <User size={20} className="text-slate-600" />
                        </div>
                        <p className="text-slate-500 text-sm font-bold">
                            No members found
                        </p>
                        <p className="text-slate-600 text-xs">
                            Try a different search term
                        </p>
                    </div>
                ) : (
                    filtered.map((m) => {
                        const isActive = selectedId === m.id;
                        return (
                            <button
                                key={m.id}
                                onClick={() => onSelect(m.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all duration-200 border-l-[3px] group ${
                                    isActive
                                        ? "bg-[#B8FF3C]/[0.06] border-[#B8FF3C]"
                                        : "border-transparent hover:bg-white/[0.03]"
                                }`}
                            >
                                <Avatar
                                    name={m.name}
                                    size="md"
                                    online={m.online}
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <span
                                            className={`font-bold text-sm truncate ${
                                                isActive
                                                    ? "text-white"
                                                    : "text-slate-200 group-hover:text-white"
                                            } transition-colors`}
                                        >
                                            {m.name}
                                        </span>
                                        <span className="text-[10px] text-slate-500 flex-shrink-0 font-medium">
                                            {m.lastMessageTime}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs text-slate-500 truncate leading-relaxed">
                                            {m.lastMessage}
                                        </p>
                                        {m.unread > 0 && (
                                            <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[#B8FF3C] text-[#0A0A0F] text-[10px] font-black flex items-center justify-center shadow-[0_0_8px_rgba(184,255,60,0.3)]">
                                                {m.unread}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );
}

/* ──────────────────── TYPING INDICATOR ──────────────────── */
function TypingIndicator({ name }: { name: string }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex items-end gap-2.5"
        >
            <Avatar name={name} size="sm" />
            <div className="bg-[#161A10] border border-white/[0.06] rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
                <span className="typing-dot w-1.5 h-1.5 rounded-full bg-slate-400" />
            </div>
            <span className="text-[10px] text-slate-600 italic ml-1">
                {name.split(" ")[0]} is typing...
            </span>
        </motion.div>
    );
}

/* ──────────────────── READ RECEIPT ICON ──────────────────── */
function ReadReceipt({ read }: { read: boolean }) {
    return (
        <span className="inline-flex items-center ml-1">
            {read ? (
                <CheckCheck size={13} className="text-[#B8FF3C]/70" />
            ) : (
                <Check size={13} className="text-slate-500" />
            )}
        </span>
    );
}

/* ──────────────────── EMPTY STATE ──────────────────── */
function EmptyState({ onInvite }: { onInvite: () => void }) {
    return (
        <div className="h-full flex flex-col items-center justify-center gap-5 text-center px-6">
            <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#B8FF3C]/15 to-emerald-500/10 border border-[#B8FF3C]/20 flex items-center justify-center shadow-[0_0_30px_rgba(184,255,60,0.1)]"
            >
                <MessageSquare size={32} className="text-[#B8FF3C]" />
            </motion.div>
            <div>
                <p className="text-white font-black text-xl">
                    Select a conversation
                </p>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed max-w-xs mx-auto">
                    Choose a member from the left to start chatting
                </p>
            </div>
            <button
                onClick={onInvite}
                className="mt-2 flex items-center gap-2 bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F] font-bold text-sm px-6 py-3 rounded-xl transition-all duration-200 hover:shadow-[0_0_24px_rgba(184,255,60,0.3)] active:scale-[0.97]"
            >
                <UserPlus size={16} />
                Invite Client
            </button>
        </div>
    );
}

/* ──────────────────── CONVERSATION VIEW ──────────────────── */
function ConversationView({
    member,
    onBack,
    onMarkRead,
}: {
    member: MockMember;
    onBack: () => void;
    onMarkRead: (id: string) => void;
}) {
    const { socket } = useSocket();
    const [messages, setMessages] = useState<MockMessage[]>(member.messages);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const [showQuickActions, setShowQuickActions] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Mark messages as read on open
    useEffect(() => {
        onMarkRead(member.id);
        setMessages(member.messages.map((m) => ({ ...m, read: true })));
    }, [member.id]);

    // Simulate typing indicator
    useEffect(() => {
        const timer1 = setTimeout(() => setIsTyping(true), 4000);
        const timer2 = setTimeout(() => setIsTyping(false), 7000);
        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, [member.id]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const handleSend = useCallback(
        (text?: string) => {
            const msg = (text || input).trim();
            if (!msg) return;
            const newMsg: MockMessage = {
                id: `new-${Date.now()}`,
                from: "coach",
                text: msg,
                time: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                }),
                read: false,
            };
            setMessages((prev) => [...prev, newMsg]);
            setInput("");
            inputRef.current?.focus();

            // Simulate read receipt after 2 seconds
            setTimeout(() => {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === newMsg.id ? { ...m, read: true } : m
                    )
                );
            }, 2000);

            // Emit via socket if available
            if (socket) {
                socket.emit("send_message", {
                    chatId: member.id,
                    senderId: "coach",
                    text: msg,
                });
            }
        },
        [input, socket, member.id]
    );

    const handleSuggestReply = () => {
        const suggestion = AI_SUGGESTIONS[member.id] || "Keep up the great work! Let me know if you need any changes to your plan.";
        setInput(suggestion);
        inputRef.current?.focus();
    };

    const handleQuickAction = (action: string) => {
        if (action === "diet") {
            handleSend(
                `📋 I've prepared a customized diet plan for you! Check your "Programs" tab — I've tailored the meals to your goals. Let me know if you want any substitutions.`
            );
        } else if (action === "schedule") {
            handleSend(
                `📅 Let's schedule your next session! I have availability this week on:\n\n• Wednesday 10:00 AM\n• Thursday 4:00 PM\n• Friday 11:00 AM\n\nWhich works best for you?`
            );
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#0A0A0F]">
            {/* ─── HEADER ─── */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 flex-shrink-0 bg-[#0D0D12]">
                <button
                    onClick={onBack}
                    className="lg:hidden w-8 h-8 flex items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-400 hover:text-white transition-colors flex-shrink-0"
                >
                    <ChevronLeft size={16} />
                </button>
                <Avatar name={member.name} size="md" online={member.online} />
                <div className="flex-1 min-w-0">
                    <p className="font-black text-white text-sm leading-none">
                        {member.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                        <Circle
                            size={7}
                            fill={member.online ? "#34d399" : "#64748b"}
                            className={member.online ? "text-emerald-400" : "text-slate-500"}
                        />
                        <span
                            className={`text-[10px] font-bold uppercase tracking-widest ${
                                member.online
                                    ? "text-emerald-400"
                                    : "text-slate-500"
                            }`}
                        >
                            {member.online ? "Online" : "Offline"}
                        </span>
                    </div>
                </div>
                <button
                    onClick={handleSuggestReply}
                    className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl bg-gradient-to-r from-violet-500/15 to-purple-500/15 border border-violet-500/20 text-violet-300 hover:text-violet-200 hover:border-violet-400/30 transition-all duration-200"
                >
                    <Sparkles size={13} />
                    <span className="hidden sm:inline">Suggest Reply</span>
                </button>
                <button className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-400 hover:text-white transition-colors">
                    <MoreVertical size={15} />
                </button>
            </div>

            {/* ─── QUICK ACTIONS BAR ─── */}
            <AnimatePresence>
                {showQuickActions && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-b border-white/5 bg-[#0D0D12]/50"
                    >
                        <div className="flex items-center gap-2 px-4 py-2.5">
                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider mr-1">
                                Quick:
                            </span>
                            <button
                                onClick={() => handleQuickAction("diet")}
                                className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-500/30 transition-all duration-200"
                            >
                                <UtensilsCrossed size={12} />
                                Send Diet Plan
                            </button>
                            <button
                                onClick={() => handleQuickAction("schedule")}
                                className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/30 transition-all duration-200"
                            >
                                <CalendarClock size={12} />
                                Schedule Session
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ─── MESSAGES ─── */}
            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
                {messages.map((msg, i) => {
                    const isCoach = msg.from === "coach";
                    return (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: i < 6 ? i * 0.04 : 0 }}
                            className={`flex items-end gap-2.5 ${
                                isCoach ? "flex-row-reverse" : ""
                            }`}
                        >
                            {!isCoach && (
                                <Avatar name={member.name} size="sm" />
                            )}
                            <div
                                className={`max-w-[75%] sm:max-w-[65%] flex flex-col gap-1 ${
                                    isCoach ? "items-end" : "items-start"
                                }`}
                            >
                                <div
                                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                                        isCoach
                                            ? "bg-[#1E2B12] text-white rounded-br-sm border border-[#B8FF3C]/15"
                                            : "bg-[#13131A] text-slate-200 rounded-bl-sm border border-white/[0.06]"
                                    }`}
                                >
                                    {msg.text}
                                </div>
                                <div
                                    className={`flex items-center gap-1 px-1 ${
                                        isCoach ? "flex-row-reverse" : ""
                                    }`}
                                >
                                    <span
                                        className={`text-[10px] ${
                                            isCoach
                                                ? "text-[#B8FF3C]/30"
                                                : "text-white/20"
                                        }`}
                                    >
                                        {msg.time}
                                    </span>
                                    {isCoach && <ReadReceipt read={msg.read} />}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}

                {/* Typing indicator */}
                <AnimatePresence>
                    {isTyping && <TypingIndicator name={member.name} />}
                </AnimatePresence>

                <div ref={messagesEndRef} />
            </div>

            {/* ─── INPUT BAR ─── */}
            <div className="flex-shrink-0 px-4 py-4 border-t border-white/5 bg-[#0D0D12]">
                <div className="flex items-center gap-2">
                    <button className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-500 hover:text-white hover:bg-white/[0.08] transition-all duration-200">
                        <Paperclip size={15} />
                    </button>
                    <div className="flex-1 relative">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === "Enter" && handleSend()
                            }
                            placeholder="Type a message..."
                            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-2xl pl-4 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_3px_rgba(184,255,60,0.06)] transition-all duration-200"
                        />
                        <button className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-yellow-400 transition-colors">
                            <Smile size={16} />
                        </button>
                    </div>
                    <button
                        onClick={() => handleSend()}
                        disabled={!input.trim()}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-[#B8FF3C] text-[#0A0A0F] hover:bg-[#d4ff6e] transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 shadow-[0_0_12px_rgba(184,255,60,0.2)]"
                    >
                        <Send size={15} />
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ──────────────────────── MAIN PAGE ──────────────────────── */
export default function CoachMessagesPage() {
    const { data: session } = useSession();
    const [members, setMembers] = useState<MockMember[]>(MOCK_MEMBERS);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [mobileView, setMobileView] = useState<"list" | "chat">("list");
    const [showInvite, setShowInvite] = useState(false);

    const selectedMember = members.find((m) => m.id === selectedId) || null;

    // Also try to load real chats from the API alongside mock data
    useEffect(() => {
        async function fetchChats() {
            if (!session?.user?.id) return;
            try {
                const res = await fetch(
                    `${
                        process.env.NEXT_PUBLIC_API_URL ||
                        "http://localhost:5000"
                    }/api/chat?userId=${session.user.id}`
                );
                const json = await res.json();
                if (json.success && json.data.length > 0) {
                    // Real chats available — could merge with mock or replace
                    // For now we keep the rich mock UI
                }
            } catch {
                // API not available — use mock data (already set)
            }
        }
        fetchChats();
    }, [session?.user?.id]);

    const handleSelect = (id: string) => {
        setSelectedId(id);
        setMobileView("chat");
    };

    const handleMarkRead = (id: string) => {
        setMembers((prev) =>
            prev.map((m) =>
                m.id === id ? { ...m, unread: 0 } : m
            )
        );
    };

    return (
        <div className="h-[calc(100vh-7rem)] flex overflow-hidden rounded-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
            {/* ── COL 1: Members Panel ── */}
            <div
                className={`flex-shrink-0 w-full lg:w-[300px] xl:w-[320px] border-r border-white/5 ${
                    mobileView === "list" ? "block" : "hidden"
                } lg:block`}
            >
                <MembersPanel
                    members={members}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                    search={search}
                    onSearchChange={setSearch}
                />
            </div>

            {/* ── COL 2: Chat Area ── */}
            <div
                className={`flex-1 min-w-0 ${
                    mobileView === "chat" ? "flex" : "hidden"
                } lg:flex flex-col`}
            >
                {selectedMember ? (
                    <ConversationView
                        member={selectedMember}
                        onBack={() => {
                            setMobileView("list");
                            setSelectedId(null);
                        }}
                        onMarkRead={handleMarkRead}
                    />
                ) : (
                    <EmptyState onInvite={() => setShowInvite(true)} />
                )}
            </div>

            {/* Invite Client Modal */}
            <InviteClientModal
                open={showInvite}
                onClose={() => setShowInvite(false)}
                coachId={session?.user?.id}
            />
        </div>
    );
}