import "dotenv/config";
import http from "http";
import { createApp } from "./app.js";
import { connectToDatabase } from "./config/db.js";

const app = createApp();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

async function bootstrap() {
	try {
		await connectToDatabase(MONGODB_URI);
		console.log("MongoDB connected");
		server.listen(PORT, () => {
			console.log(`Server running on http://localhost:${PORT}`);
		});
	} catch (err) {
		console.error("Failed to start server:", err);
		process.exit(1);
	}
}

bootstrap();
