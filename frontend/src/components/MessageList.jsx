export default function MessageList({ messages }) {
  return (
    <div className="flex-1 overflow-y-auto p-4">
      {messages.map((m) => (
        <div key={m.id} className="mb-2">
          <span className="font-semibold">{m.sender.fullName}: </span>
          <span>{m.text}</span>
        </div>
      ))}
    </div>
  );
}
