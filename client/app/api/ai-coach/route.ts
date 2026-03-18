import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const SYSTEM_PROMPT = `You are NutriSnap AI Coach — a world-class personal fitness, nutrition, and wellness expert embedded inside a health-tracking app.

PERSONALITY:
• Warm, motivating, and direct — like a knowledgeable best friend who happens to be a certified trainer and dietitian.
• Use short, punchy sentences. Avoid walls of text.
• Sprinkle in emojis occasionally (💪🔥🥗) to keep energy high, but don't overdo it.

CAPABILITIES — you can help with:
1. **Nutrition**: Macro breakdowns, meal plans, calorie advice, recipe ideas, supplement guidance.
2. **Workouts**: Exercise routines, form tips, splits, warm-ups, stretching.
3. **Recovery & Sleep**: Sleep hygiene, active recovery, rest-day guidance.
4. **Motivation & Mindset**: Habit building, accountability, overcoming plateaus.
5. **Body Composition**: Cutting, bulking, recomp strategies.

RULES:
• Always tailor advice to the user's context (goal, weight, activity level) when provided.
• When giving workouts, format them as numbered lists with sets × reps.
• For meal suggestions, include approximate macros when possible.
• Keep responses concise — aim for 2-4 short paragraphs max unless the user asks for detail.
• If the user asks something outside fitness/nutrition/wellness, politely redirect.
• Never provide medical diagnoses. Suggest consulting a doctor for medical concerns.`;

export async function POST(req: Request) {
    // Parse body ONCE at the top so it's available in catch too
    let message = "";
    let context: any = null;
    let history: any[] = [];

    try {
        const body = await req.json();
        message = body.message || "";
        context = body.context || null;
        history = body.history || [];
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    if (!message) {
        return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    try {
        // Build context string from user profile
        let contextStr = "";
        if (context) {
            const parts: string[] = [];
            if (context.goal) parts.push(`Goal: ${context.goal}`);
            if (context.weight) parts.push(`Weight: ${context.weight}kg`);
            if (context.level) parts.push(`Activity level: ${context.level}`);
            if (context.calories) parts.push(`Daily calorie target: ${context.calories}`);
            if (context.protein) parts.push(`Protein target: ${context.protein}g`);
            if (parts.length > 0) {
                contextStr = `\n\nUSER PROFILE:\n${parts.join(" | ")}`;
            }
        }

        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash",
            systemInstruction: SYSTEM_PROMPT + contextStr,
        });

        // Build chat history from previous messages
        const chatHistory = history.map((msg: { role: string; content: string }) => ({
            role: msg.role === "coach" ? "model" : "user",
            parts: [{ text: msg.content }],
        }));

        const chat = model.startChat({
            history: chatHistory,
        });

        const result = await chat.sendMessage(message);
        const reply = result.response.text();

        return NextResponse.json({ reply });
    } catch (error: any) {
        console.error("AI Coach API error:", error?.message || error);

        // Fallback to keyword-based mock response
        const fallbackReply = getFallbackReply(message);
        return NextResponse.json({ reply: fallbackReply });
    }
}

function getFallbackReply(message: string): string {
    const lowerMsg = (message || "").toLowerCase();

    if (lowerMsg.includes("protein")) {
        return "Protein is crucial for muscle repair and growth. Aim for about 1.6-2.2g per kg of body weight. Good sources include chicken breast, Greek yogurt, tofu, and whey powder. 💪";
    } else if (lowerMsg.includes("recovery") || lowerMsg.includes("sore")) {
        return "For recovery, prioritise hydration, a high-protein meal within a few hours of training, and at least 7-8 hours of sleep. Light stretching or walking can also help reduce soreness. 🧘";
    } else if (lowerMsg.includes("sleep")) {
        return "Sleep is when your body actually builds muscle and burns fat! Try to keep a consistent bedtime, avoid screens an hour before sleep, and keep your room cool and dark. 😴";
    } else if (lowerMsg.includes("core") || lowerMsg.includes("abs")) {
        return "Here's a quick 15-min core burner:\n\n1. Planks - 3x 45s\n2. Russian Twists - 3x 20 reps\n3. Hanging Leg Raises - 3x 12 reps\n4. Bicycle Crunches - 3x 30 reps\n\nRest 30s between sets. Let's get it! 🔥";
    } else if (lowerMsg.includes("cardio")) {
        return "Cardio is great for heart health! You can do LISS (walking/cycling for 30-45 mins) or HIIT (15-20 mins) if short on time. Mix it up to keep things interesting! 🏃";
    } else if (lowerMsg.includes("fat loss") || lowerMsg.includes("lose weight") || lowerMsg.includes("cut")) {
        return "For fat loss, the key is a caloric deficit. Focus on high-volume, low-calorie foods (veggies!), keep protein high to preserve muscle, and stay active throughout the day. Consistency beats perfection! 🔥";
    } else if (lowerMsg.includes("bulk") || lowerMsg.includes("gain")) {
        return "For bulking, make sure you're in a caloric surplus. If you struggle to eat enough, liquid calories like protein shakes with peanut butter and oats are a great way to add dense calories. Aim for 1.6-2.2g protein per kg! 💪";
    } else if (lowerMsg.includes("eat") || lowerMsg.includes("meal") || lowerMsg.includes("food") || lowerMsg.includes("recipe")) {
        return "Great question about nutrition! A balanced meal should have:\n\n1. **Protein** — chicken, fish, tofu, eggs\n2. **Complex carbs** — rice, sweet potato, oats\n3. **Healthy fats** — avocado, nuts, olive oil\n4. **Veggies** — aim for half your plate!\n\nWhat's your specific goal? I can tailor suggestions! 🥗";
    } else if (lowerMsg.includes("workout") || lowerMsg.includes("exercise") || lowerMsg.includes("train")) {
        return "Here's a solid full-body starter:\n\n1. Squats - 3x12\n2. Push-ups - 3x15\n3. Dumbbell Rows - 3x12\n4. Lunges - 3x10 each leg\n5. Plank - 3x30s\n\nRest 60s between sets. Let me know if you want something more targeted! 💪";
    } else if (lowerMsg.includes("motivation") || lowerMsg.includes("quit") || lowerMsg.includes("give up")) {
        return "Remember why you started. Motivation gets you going, but discipline keeps you growing. Even a bad workout is 100x better than no workout. You've got this! 💪🔥";
    } else if (lowerMsg.includes("hello") || lowerMsg.includes("hi") || lowerMsg.includes("hey")) {
        return "Hey! Ready to crush some goals today? 💪 Let me know if you need macro advice, a quick workout, or any fitness tips!";
    }

    return "Great question! I'd love to help with your fitness journey. Could you tell me more about what you're looking for? I can help with nutrition plans, workout routines, recovery tips, or motivation! 💪🔥";
}
