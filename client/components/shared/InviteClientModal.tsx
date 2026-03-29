"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Mail, UserPlus, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface InviteClientModalProps {
    open: boolean;
    onClose: () => void;
    coachId?: string;
}

export default function InviteClientModal({ open, onClose, coachId }: InviteClientModalProps) {
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [errorMsg, setErrorMsg] = useState("");

    const handleInvite = async () => {
        if (!email.trim()) return;

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            setStatus("error");
            setErrorMsg("Please enter a valid email address.");
            return;
        }

        setStatus("loading");
        setErrorMsg("");

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/api/coach/invite`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ coachId, email: email.trim() }),
                }
            );

            const json = await res.json();

            if (json.success) {
                setStatus("success");
                setTimeout(() => {
                    setEmail("");
                    setStatus("idle");
                    onClose();
                }, 2000);
            } else {
                setStatus("error");
                setErrorMsg(json.error || "Failed to send invite.");
            }
        } catch {
            setStatus("error");
            setErrorMsg("Network error. Please try again.");
        }
    };

    const handleClose = () => {
        setEmail("");
        setStatus("idle");
        setErrorMsg("");
        onClose();
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 flex items-center justify-center px-4"
                    onClick={handleClose}
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative w-full max-w-md bg-[#13131A] border border-white/[0.08] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#B8FF3C]/10 border border-[#B8FF3C]/20 flex items-center justify-center">
                                    <UserPlus size={18} className="text-[#B8FF3C]" />
                                </div>
                                <div>
                                    <h3 className="text-base font-black text-white">Invite Client</h3>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                        Send an invite via email
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={handleClose}
                                className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.1] transition-all duration-200"
                            >
                                <X size={14} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-5 space-y-4">
                            {/* Email input */}
                            <div>
                                <label className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">
                                    Client Email Address
                                </label>
                                <div className="relative">
                                    <Mail
                                        size={15}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                                    />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (status === "error") {
                                                setStatus("idle");
                                                setErrorMsg("");
                                            }
                                        }}
                                        onKeyDown={(e) => e.key === "Enter" && handleInvite()}
                                        placeholder="e.g. member@email.com"
                                        disabled={status === "loading" || status === "success"}
                                        className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#B8FF3C]/30 focus:shadow-[0_0_0_3px_rgba(184,255,60,0.06)] transition-all duration-200 disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            {/* Status messages */}
                            <AnimatePresence mode="wait">
                                {status === "error" && errorMsg && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
                                    >
                                        <AlertCircle size={14} className="text-red-400 flex-shrink-0" />
                                        <span className="text-xs text-red-400 font-medium">{errorMsg}</span>
                                    </motion.div>
                                )}
                                {status === "success" && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -5 }}
                                        className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3"
                                    >
                                        <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />
                                        <span className="text-xs text-emerald-400 font-medium">
                                            Invite sent successfully!
                                        </span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Info note */}
                            <div className="bg-white/[0.02] border border-white/[0.04] rounded-xl px-4 py-3">
                                <p className="text-[11px] text-slate-500 leading-relaxed">
                                    The client will receive an invitation to connect with you. If
                                    they already have a NutriSnap account, they{"'"}ll be linked
                                    automatically.
                                </p>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-5 pb-5 flex gap-3">
                            <button
                                onClick={handleClose}
                                className="flex-1 flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white font-bold text-sm py-3 rounded-xl border border-white/[0.08] hover:border-white/[0.15] transition-all duration-200 active:scale-[0.97]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleInvite}
                                disabled={!email.trim() || status === "loading" || status === "success"}
                                className="flex-1 flex items-center justify-center gap-2 bg-[#B8FF3C] hover:bg-[#d4ff6e] text-[#0A0A0F] font-bold text-sm py-3 rounded-xl transition-all duration-200 hover:shadow-[0_0_24px_rgba(184,255,60,0.25)] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {status === "loading" ? (
                                    <>
                                        <Loader2 size={15} className="animate-spin" />
                                        Sending...
                                    </>
                                ) : status === "success" ? (
                                    <>
                                        <CheckCircle size={15} />
                                        Sent!
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={15} />
                                        Send Invite
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
