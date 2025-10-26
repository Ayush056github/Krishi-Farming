<!-- # Chatbot API Setup Guide

## Overview
The chatbot is now integrated with Google Gemini AI API to provide intelligent agricultural advice to farmers.

## Setup Instructions

### 1. Get Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### 2. Configure Environment Variables

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Create a `.env` file (if it doesn't exist):
   ```bash
   copy example.env .env
   ```

3. Open `.env` and add your Gemini API key:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/krishi_kisan
   CORS_ORIGIN=http://localhost:5173
   GEMINI_API_KEY=your_actual_api_key_here
   ```

### 3. Start the Application

1. **Start the backend server:**
   ```bash
   cd server
   npm run dev
   ```

2. **Start the frontend (in a new terminal):**
   ```bash
   cd client
   npm run dev
   ```

### 4. Test the Chatbot

1. Open your browser and navigate to `http://localhost:5173`
2. Go to the Chatbot page
3. Fill in your farming details on the left panel (optional but recommended for better advice)
4. Type a question like:
   - "What is the best time to plant rice?"
   - "How can I improve soil fertility?"
   - "What are common pests for wheat crops?"
5. Press Enter or click the send button

## API Endpoint

**POST** `/api/chat`

**Request Body:**
```json
{
  "message": "Your question here",
  "context": {
    "farmSize": "5",
    "location": "Palakkad",
    "cropType": "Rice",
    "season": "Kharif",
    "weather": "Rainy",
    "soilType": "Alluvial"
  }
}
```

**Response:**
```json
{
  "response": "AI-generated advice here",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Features

- **Context-Aware Responses**: The AI considers your farm details (size, location, crop type, season, weather, soil type) when providing advice
- **Real-time Chat**: Instant responses from the AI
- **Loading States**: Visual feedback while waiting for responses
- **Error Handling**: Graceful error messages if the API is unavailable

## Troubleshooting

### "API key not configured" error
- Make sure you've added `GEMINI_API_KEY` to your `.env` file
- Restart the server after adding the API key

### "Failed to connect to server" error
- Ensure the backend server is running on port 5000
- Check that CORS is properly configured

### Rate Limiting
- Gemini API has rate limits on the free tier
- If you hit the limit, wait a few minutes before trying again

## Notes

- The Gemini API is free to use with reasonable rate limits
- All farming context is sent with each message to provide personalized advice
- The AI is specifically prompted to act as an agricultural advisor for Indian farmers -->
