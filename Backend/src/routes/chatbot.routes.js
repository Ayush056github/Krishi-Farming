import { Router } from "express";

const router = Router();

router.post("/chat", async (req, res) => {
	try {
		const { message, context } = req.body;

		if (!message || typeof message !== "string") {
			return res.status(400).json({ error: "Message is required" });
		}

		// Build context string from farming details
		let contextPrompt = "";
		if (context) {
			const details = [];
			if (context.farmSize) details.push(`Farm Size: ${context.farmSize} acres`);
			if (context.location) details.push(`Location: ${context.location}`);
			if (context.cropType && context.cropType !== "None") details.push(`Crop Type: ${context.cropType}`);
			if (context.season && context.season !== "None") details.push(`Season: ${context.season}`);
			if (context.weather && context.weather !== "None") details.push(`Weather: ${context.weather}`);
			if (context.soilType) details.push(`Soil Type: ${context.soilType}`);
			
			if (details.length > 0) {
				contextPrompt = `\n\nFarmer's Context:\n${details.join("\n")}`;
			}
		}

		// System prompt for agriculture assistant
		const systemPrompt = `You are an expert agricultural advisor helping Indian farmers. Provide practical, actionable advice based on their farming context. Be concise, helpful, and culturally aware. Focus on sustainable farming practices, crop management, pest control, irrigation, and yield optimization.${contextPrompt}`;

		// Call OpenAI API
		const apiKey = process.env.OPENAI_API_KEY;
		if (!apiKey) {
			return res.status(500).json({ 
				error: "API key not configured. Please set OPENAI_API_KEY in environment variables." 
			});
		}

		const response = await fetch(
			"https://api.openai.com/v1/chat/completions",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${apiKey}`
				},
				body: JSON.stringify({
					model: "gpt-3.5-turbo",
					messages: [
						{
							role: "system",
							content: systemPrompt
						},
						{
							role: "user",
							content: message
						}
					],
					temperature: 0.7,
					max_tokens: 1024,
				}),
			}
		);

		if (!response.ok) {
			const errorData = await response.json();
			console.error("OpenAI API Error:", errorData);
			return res.status(response.status).json({ 
				error: "Failed to get response from AI service",
				details: errorData 
			});
		}

		const data = await response.json();
		const aiResponse = data.choices?.[0]?.message?.content || "I apologize, but I couldn't generate a response. Please try again.";

		res.json({ 
			response: aiResponse,
			timestamp: new Date().toISOString() 
		});

	} catch (error) {
		console.error("Chatbot error:", error);
		res.status(500).json({ 
			error: "An error occurred while processing your request",
			message: error.message 
		});
	}
});

export default router;
