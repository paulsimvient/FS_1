import carb
import omni.ext
import omni.ui as ui
import json
import pika
import os
import asyncio
import websockets
import threading
from typing import Optional
from pxr import Usd

def read_usd_sensor_weather_params(usd_path):
    stage = Usd.Stage.Open(usd_path)
    lidar = stage.GetPrimAtPath("/World/LidarSensor")
    range_val = lidar.GetAttribute("range").Get() if lidar.HasAttribute("range") else None
    fov_val = lidar.GetAttribute("horizontalFov").Get() if lidar.HasAttribute("horizontalFov") else None
    weather = stage.GetPrimAtPath("/World/Weather")
    temperature = weather.GetAttribute("temperature").Get() if weather.HasAttribute("temperature") else None
    print(f"[USD] Lidar range: {range_val}, FOV: {fov_val}, Temperature: {temperature}")
    return {"range": range_val, "fov": fov_val, "temperature": temperature}

class ScenarioExtension(omni.ext.IExt):
    def on_startup(self, ext_id):
        self._window = None
        self._test_case = None
        self._rabbitmq_host = os.getenv('RABBITMQ_HOST', 'localhost')
        self._rabbitmq_queue = os.getenv('RABBITMQ_QUEUE', 'isaacsim-status-events')
        self._signaling_server_url = os.getenv('SIGNALING_SERVER_URL', 'ws://localhost:3009/ws')
        self._signaling_websocket: Optional[websockets.WebSocketServerProtocol] = None
        self._signaling_thread: Optional[threading.Thread] = None
        self._setup_ui()
        self._connect_to_signaling_server()
        carb.log_info("ScenarioExtension started")

    def on_shutdown(self):
        if self._window:
            self._window = None
        self._disconnect_from_signaling_server()
        carb.log_info("ScenarioExtension shutdown")

    def _setup_ui(self):
        self._window = ui.Window("Scenario Injection", width=400, height=300)
        with self._window.frame:
            with ui.VStack():
                ui.Label("Load and run test cases dynamically")
                ui.Button("Load Test Case JSON", clicked_fn=self._on_load_test_case)
                ui.Button("Run Test", clicked_fn=self._on_run_test)
                ui.Button("Hot Swap Config", clicked_fn=self._on_hot_swap)
                
                # RTC Status
                ui.Spacer(height=10)
                ui.Label("RTC Connection Status")
                self._rtc_status_label = ui.Label("Disconnected", style={"color": "red"})
                ui.Button("Connect to Signaling Server", clicked_fn=self._connect_to_signaling_server)

    def _connect_to_signaling_server(self):
        """Connect to the WebRTC signaling server"""
        if self._signaling_thread and self._signaling_thread.is_alive():
            carb.log_warn("Signaling connection already active")
            return
        
        self._signaling_thread = threading.Thread(target=self._signaling_worker, daemon=True)
        self._signaling_thread.start()

    def _disconnect_from_signaling_server(self):
        """Disconnect from the WebRTC signaling server"""
        if self._signaling_websocket:
            asyncio.run(self._signaling_websocket.close())
            self._signaling_websocket = None

    def _signaling_worker(self):
        """Worker thread for WebSocket signaling communication"""
        try:
            asyncio.run(self._signaling_loop())
        except Exception as e:
            carb.log_error(f"Signaling worker error: {e}")

    async def _signaling_loop(self):
        """Main signaling loop"""
        try:
            async with websockets.connect(self._signaling_server_url) as websocket:
                self._signaling_websocket = websocket
                carb.log_info("Connected to signaling server")
                
                # Identify as Isaac Sim client
                await websocket.send(json.dumps({
                    "type": "identify",
                    "client_type": "isaac_sim"
                }))
                
                # Update UI status
                if hasattr(self, '_rtc_status_label'):
                    self._rtc_status_label.text = "Connected"
                    self._rtc_status_label.style = {"color": "green"}
                
                # Listen for messages
                async for message in websocket:
                    try:
                        data = json.loads(message)
                        await self._handle_signaling_message(data)
                    except json.JSONDecodeError:
                        carb.log_warn(f"Invalid JSON message: {message}")
                        
        except Exception as e:
            carb.log_error(f"Signaling connection error: {e}")
            if hasattr(self, '_rtc_status_label'):
                self._rtc_status_label.text = "Connection Error"
                self._rtc_status_label.style = {"color": "red"}

    async def _handle_signaling_message(self, message: dict):
        """Handle incoming signaling messages"""
        msg_type = message.get("type")
        
        if msg_type == "offer":
            # Handle WebRTC offer from frontend
            carb.log_info("Received WebRTC offer from frontend")
            # TODO: Process WebRTC offer and create answer
            # For now, just acknowledge
            if self._signaling_websocket:
                await self._signaling_websocket.send(json.dumps({
                    "type": "answer",
                    "sdp": "placeholder_answer_sdp"
                }))
        
        elif msg_type == "ice_candidate":
            # Handle ICE candidate from frontend
            carb.log_info("Received ICE candidate from frontend")
            # TODO: Process ICE candidate
            pass
        
        elif msg_type == "ping":
            # Respond to ping
            if self._signaling_websocket:
                await self._signaling_websocket.send(json.dumps({"type": "pong"}))

    def _on_load_test_case(self):
        # TODO: Use file picker dialog
        path = ui.get_file_path("Select Test Case JSON")
        if path:
            with open(path, 'r') as f:
                self._test_case = json.load(f)
            carb.log_info(f"Loaded test case: {path}")

    def _on_run_test(self):
        if not self._test_case:
            carb.log_warn("No test case loaded!")
            return
        # TODO: Create actors and sensors in USD scene based on self._test_case
        carb.log_info(f"Running test: {self._test_case.get('name')}")
        # --- DEMO: Read USD params ---
        usd_path = self._test_case.get('usd_path')
        if usd_path and os.path.exists(usd_path):
            read_usd_sensor_weather_params(usd_path)
        # --- END DEMO ---
        self._emit_status_event('started')
        # TODO: Run simulation loop, monitor, and emit more events
        self._emit_status_event('completed')

    def _on_hot_swap(self):
        # TODO: Allow hot-swapping test case configs
        carb.log_info("Hot swap triggered")
        self._emit_status_event('hotswap')

    def _emit_status_event(self, status):
        try:
            connection = pika.BlockingConnection(pika.ConnectionParameters(host=self._rabbitmq_host))
            channel = connection.channel()
            channel.queue_declare(queue=self._rabbitmq_queue)
            event = {
                'status': status,
                'test_case': self._test_case.get('name') if self._test_case else None
            }
            channel.basic_publish(exchange='', routing_key=self._rabbitmq_queue, body=json.dumps(event))
            connection.close()
            carb.log_info(f"Emitted status event: {status}")
        except Exception as e:
            carb.log_warn(f"Failed to emit status event: {e}") 