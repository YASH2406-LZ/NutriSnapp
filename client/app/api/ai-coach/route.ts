import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { message, context } = await req.json();

        if (!message) {
            return NextResponse.json({ error: "Message is required" }, { status: 400 });
        }

        // --- Mock AI Logic ---
        // We simulate a processing delay to make it feel like AI
        await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));

        const lowerMsg = message.toLowerCase();
        let reply = "I hear you! Staying consistent is key. What else is on your mind regarding your fitness journey?";

        // Keyword based mock responses
        if (lowerMsg.includes("protein")) {
            reply = "Protein is crucial for muscle repair and growth. Aim for about 1.6-2.2g per kg of body weight depending on your activity level. Good sources include chicken breast, Greek yogurt, tofu, and whey powder.";
        } else if (lowerMsg.includes("recovery") || lowerMsg.includes("sore")) {
            reply = "For recovery, prioritise hydration, a high-protein meal within a few hours of training, and least 7-8 hours of sleep. Light stretching or walking can also help reduce soreness.";
        } else if (lowerMsg.includes("sleep")) {
            reply = "Sleep is when your body actually builds muscle and burns fat! Try to keep a consistent bedtime, avoid screens an hour before sleep, and keep your room cool and dark.";
        } else if (lowerMsg.includes("core") || lowerMsg.includes("abs")) {
            reply = "Here's a quick 15-min core burner for you:\n\n1. Planks - 3x 45s\n2. Russian Twists - 3x 20 reps\n3. Hanging Leg Raises (or lying) - 3x 12 reps\n4. Bicycle Crunches - 3x 30 reps\n\nRest 30 seconds between sets. Let's get it!";
        } else if (lowerMsg.includes("cardio")) {
            reply = "Cardio is great for heart health and increasing calorie burn. You can do LISS (Low-Intensity Steady State) like walking or cycling for 30-45 mins, or HIIT (High-Intensity Interval Training) for 15-20 mins if you're short on time.";
        } else if (lowerMsg.includes("hi") || lowerMsg.includes("hello")) {
            reply = "Hey! Ready to crush some goals today? Let me know if you need macro advice, a quick workout, or any fitness tips.";
        } else if (lowerMsg.includes("motivation")) {
            reply = "Remember why you started. Motivation gets you going, but discipline keeps you growing. Even a bad workout is 100x better than no workout. You've got this! 💪";
        } else if (lowerMsg.includes("fat loss") || lowerMsg.includes("lose weight")) {
            reply = "For fat loss, the most important factor is being in a caloric deficit. Focus on high-volume, low-calorie foods (like veggies) to stay full, keep protein high to preserve muscle, and stay active throughout the day.";
        }

        // Add some context awareness if available
        if (context) {
             if (context.goal === "cut" && lowerMsg.includes("eat")) {
                 reply = "Since your goal is to cut, focus on high-volume, low-calorie foods. Lots of leafy greens, lean proteins, and stay hydrated to combat hunger cravings!";
             } else if (context.goal === "bulk" && lowerMsg.includes("eat")) {
                 reply = "Since you're bulking, make sure you're getting enough calories! If you struggle to eat enough, liquid calories like protein shakes with peanut butter and oats are a great way to add dense calories.";
             }
        }

        return NextResponse.json({ reply });

    } catch (error) {
        console.error("AI Coach API error:", error);
        return NextResponse.json(
            { error: "Failed to process request" },
            { status: 500 }
        );
    }
}
