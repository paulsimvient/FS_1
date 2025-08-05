import asyncio
import websockets

async def test_ws():
    uri = "ws://localhost:8081/ws"
    async with websockets.connect(uri) as websocket:
        print("Connected to WebSocket")
        await websocket.send("hello")
        print("Sent: hello")
        for _ in range(3):
            msg = await websocket.recv()
            print(f"Received: {msg}")
        await websocket.close()
        print("Closed connection")

if __name__ == "__main__":
    asyncio.run(test_ws()) 