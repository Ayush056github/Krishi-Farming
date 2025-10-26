<!-- # Chatbot Troubleshooting Guide

## Common Issues and Solutions

### Issue: Chatbot not responding to questions

#### Possible Causes:

1. **Backend server is not running**
2. **Missing or invalid GEMINI_API_KEY**
3. **MongoDB connection issues**
4. **CORS issues**
5. **Network connectivity problems**

---

## Step-by-Step Troubleshooting

### 1. Check if Backend Server is Running

Open a terminal and check if the server is running on port 5000:

```bash
# Windows PowerShell
Test-NetConnection -ComputerName localhost -Port 5000
```

If the server is not running, start it:

```bash
cd server
npm run dev
```

**Expected Output:**
```
MongoDB connected
Server running on http://localhost:5000
```

---

### 2. Verify Environment Variables

Check if your `.env` file exists in the `server` folder:

```bash
cd server
ls .env
```

If it doesn't exist, create it using the `.env.example` template:

```bash
cp .env.example .env
```

**Required Environment Variables:**

```env
PORT=5000
CORS_ORIGIN=*
MONGODB_URI=mongodb://localhost:27017/krishi-kisan
GEMINI_API_KEY=your_actual_api_key_here
```

#### Get Your Gemini API Key:

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API key
5. Paste it in your `.env` file as `GEMINI_API_KEY=your_key_here`

---

### 3. Check MongoDB Connection

Make sure MongoDB is running on your system:

```bash
# Windows - Check if MongoDB service is running
Get-Service -Name MongoDB
```

If MongoDB is not installed or not running:
- Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
- Or use MongoDB Atlas (cloud): [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

For MongoDB Atlas, update your `.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/krishi-kisan
```

---

### 4. Check Browser Console for Errors

1. Open your browser's Developer Tools (F12)
2. Go to the **Console** tab
3. Try sending a message in the chatbot
4. Look for error messages

**Common Console Errors:**

- **"Failed to fetch"** → Backend server is not running
- **"HTTP error! status: 500"** → Check server logs for API key or database issues
- **"CORS error"** → Check CORS_ORIGIN in .env file

---

### 5. Check Server Logs

When you send a message, check the terminal where the server is running for error messages:

**Common Server Errors:**

- **"API key not configured"** → Add GEMINI_API_KEY to .env
- **"Failed to connect to MongoDB"** → Check MongoDB connection
- **"Gemini API Error"** → Invalid API key or API quota exceeded

---

### 6. Test the API Endpoint Directly

Use PowerShell to test if the API endpoint is working:

```powershell
$body = @{
    message = "What is the best season for wheat?"
    context = @{
        farmSize = "5"
        location = "Punjab"
        cropType = "Wheat"
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/chat" -Method POST -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "response": "Wheat is best grown during the Rabi season...",
  "timestamp": "2024-10-12T05:54:00.000Z"
}
```

---

## Quick Fix Checklist

- [ ] Backend server is running (`npm run dev` in server folder)
- [ ] `.env` file exists in server folder
- [ ] `GEMINI_API_KEY` is set in `.env` file
- [ ] MongoDB is running or MongoDB URI is correct
- [ ] Port 5000 is not blocked by firewall
- [ ] Browser console shows no CORS errors
- [ ] Frontend is running (`npm run dev` in client folder)

---

## Still Not Working?

1. **Restart both frontend and backend servers**
2. **Clear browser cache and reload**
3. **Check if any antivirus/firewall is blocking connections**
4. **Verify API key is valid** (test at [Google AI Studio](https://aistudio.google.com/))

---

## Contact Support

If the issue persists, provide:
- Browser console errors
- Server terminal logs
- Steps you've already tried -->
