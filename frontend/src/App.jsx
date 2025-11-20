import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:3000"); // 👈 Backend URL

const App = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  // 👇 This ref will track the bottom of the chat
  const messagesEndRef = useRef(null);

  // 📌 Function to scroll the chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // 👂 Listen for AI response
    socket.on("ai-message-response", (data) => {
      setMessages((prev) => [...prev, { text: data.response, sender: "bot" }]);
    });

    return () => {
      socket.off("ai-message-response");
    };
  }, []);

  useEffect(() => {
    // 🔁 Whenever messages change, scroll down
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (input.trim() === "") return;

    // 💬 Add user message to UI
    setMessages((prev) => [...prev, { text: input, sender: "user" }]);

    // 🚀 Send message to backend
    socket.emit("ai-message", input);

    setInput("");
  };

  const handleInputKeyDown = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-200">
      <div className="w-full max-w-md bg-white rounded-lg shadow-lg flex flex-col h-[600px]">
        <div className="w-full max-w-md flex items-center justify-center py-2 bg-blue-400 rounded-t-lg">
          <h1>chat interface</h1>
        </div>

        {/* 💬 Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.sender === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-lg ${
                  msg.sender === "user"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* 👇 Empty div at bottom to scroll into */}
          <div ref={messagesEndRef} />
        </div>

        {/* 📝 Input Box */}
        <div className="p-4 border-t flex gap-2">
          <input
            type="text"
            className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleInputKeyDown}
          />
          <button
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
            onClick={handleSend}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
