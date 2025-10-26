import { Router } from "express";

const router = Router();

router.post("/analyze-image", async (req, res) => {
	try {
		const { image, prompt } = req.body;

		if (!image) {
			return res.status(400).json({ error: "Image is required" });
		}

		// Check if image is base64 encoded
		if (!image.startsWith("data:image/")) {
			return res.status(400).json({ error: "Invalid image format. Please provide a base64 encoded image." });
		}

		const apiKey = process.env.OPENAI_API_KEY;
		if (!apiKey) {
			return res.status(500).json({ 
				error: "API key not configured. Please set OPENAI_API_KEY in environment variables." 
			});
		}

		// Default prompt for agricultural analysis
		const defaultPrompt = `You are an expert agricultural advisor for Indian farmers, especially in Kerala. 
Analyze this image and provide:
1. **Identification**: What crop/plant/disease/pest do you see?
2. **Detailed Analysis**: Describe what you observe in detail
3. **Symptoms**: List any visible symptoms or issues
4. **Causes**: What might be causing this (if it's a problem)
5. **Kerala-Specific Factors**: Consider Kerala's climate (high humidity, monsoon, tropical)
6. **Recommendations**: Provide actionable advice for farmers
7. **Treatment**: If it's a disease/pest, suggest organic and chemical treatments
8. **Prevention**: How to prevent this in the future

Be practical, concise, and culturally aware. Focus on solutions available to Indian farmers.`;

		const userPrompt = prompt || defaultPrompt;

		// Call OpenAI Vision API
		const response = await fetch(
			"https://api.openai.com/v1/chat/completions",
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Authorization": `Bearer ${apiKey}`
				},
				body: JSON.stringify({
					model: "gpt-4o-mini",
					messages: [
						{
							role: "user",
							content: [
								{
									type: "text",
									text: userPrompt
								},
								{
									type: "image_url",
									image_url: {
										url: image
									}
								}
							]
						}
					],
					max_tokens: 1500,
				}),
			}
		);

		if (!response.ok) {
			const errorData = await response.json();
			console.error("OpenAI Vision API Error:", errorData);
			return res.status(response.status).json({ 
				error: "Failed to analyze image",
				details: errorData 
			});
		}

		const data = await response.json();
		const analysis = data.choices?.[0]?.message?.content || "I apologize, but I couldn't analyze the image. Please try again.";

		res.json({ 
			analysis,
			timestamp: new Date().toISOString() 
		});

	} catch (error) {
		console.error("Image analysis error:", error);
		res.status(500).json({ 
			error: "An error occurred while analyzing the image",
			message: error.message 
		});
	}
});

export default router;
