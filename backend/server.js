const app = require('./src/app');
require("dotenv").config();
const generateResponse = require('./src/services/ai.service');

const { createServer } = require("http");
const { Server } = require("socket.io");

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173", // 👈 put your frontend URL here
    methods: ["GET", "POST"]
  }
});



io.on("connection", (socket) => {
    const chatHistory = [];
    console.log("a user connected");

    socket.on("disconnect", () => {
        console.log("user disconnected");
    });

    socket.on("ai-message", async (data) => {
        console.log("message received", data);

        chatHistory.push({
            role: "user",
            parts: [data]
        });

        const response = await generateResponse(chatHistory);

        chatHistory.push({
            role: "model",
            parts: [response]
        });

        console.log("ai response", response);

        socket.emit("ai-message-response", { response });
    });
});

httpServer.listen(3000, () => {
    console.log("server is running on port 3000");
});
