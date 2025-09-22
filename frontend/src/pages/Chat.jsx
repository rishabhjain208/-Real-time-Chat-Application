import { useEffect, useState, useRef } from "react";
import api from "../utils/api";
import io from "socket.io-client";

export default function Chat() {
  const [rooms, setRooms] = useState([]);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const socketRef = useRef(null);

  const loggedInUserId = localStorage.getItem("userId");
  console.log("Logged-in User ID:", loggedInUserId);

  useEffect(() => {
    socketRef.current = io("http://localhost:5000");

    socketRef.current.on("connect", () => {
      console.log("Connected to socket server:", socketRef.current.id);
    });

    socketRef.current.on("newMessage", (msg) => {
      if (currentRoom && msg.roomId === currentRoom.id) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [currentRoom]);

  useEffect(() => {
    api.get("/rooms")
      .then((res) => setRooms(res.data.rooms))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!currentRoom) return;

    socketRef.current.emit("leaveRoom", currentRoom?.id);

    api.get(`/messages/room/${currentRoom.id}/messages`)
      .then((res) => setMessages(res.data.messages))
      .catch(console.error);

    socketRef.current.emit("joinRoom", currentRoom.id);
  }, [currentRoom]);

  const sendMessage = async () => {
    if (!text.trim() || !currentRoom) return;

    try {
      const res = await api.post(`/messages/room/${currentRoom.id}/send`, { text });

      socketRef.current.emit("sendMessage", res.data.data);

      setMessages((prev) => [...prev, res.data.data]);
      setText("");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen">
      <div className="w-1/4 bg-gray-200 p-4">
        <h2 className="font-bold mb-2">Rooms</h2>
        {rooms.map((r) => (
          <div
            key={r.id}
            className={`p-2 cursor-pointer rounded ${
              currentRoom?.id === r.id ? "bg-gray-400" : "hover:bg-gray-300"
            }`}
            onClick={() => setCurrentRoom(r)}
          >
            {r.name}
          </div>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`mb-2 flex ${
                String(m.sender.id) === String(loggedInUserId) ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`p-2 rounded ${
                  String(m.sender.id) === String(loggedInUserId)
                    ? "bg-blue-500 text-white"
                    : "bg-gray-300 text-black"
                }`}
              >
                <strong>{m.sender.fullName}: </strong>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        {currentRoom && (
          <div className="p-4 border-t flex">
            <input
              className="flex-1 border p-2 mr-2"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message"
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <button
              onClick={sendMessage}
              className="bg-blue-500 text-white px-4 py-2 rounded"
            >
              Send
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
