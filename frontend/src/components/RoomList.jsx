
export default function RoomList({ rooms, currentRoom, onSelectRoom }) {
  return (
    <div className="bg-gray-200 h-full overflow-y-auto">

      <div className="p-4">
        <h2 className="font-bold mb-2">Rooms</h2>
        {rooms.map((room) => (
          <div
            key={room.id}
            onClick={() => onSelectRoom(room)}
            className={`p-2 cursor-pointer rounded ${
              currentRoom?.id === room.id ? "bg-gray-400" : "hover:bg-gray-300"
            }`}
          >
            {room.name}
          </div>
        ))}
      </div>
    </div>
  );
}
