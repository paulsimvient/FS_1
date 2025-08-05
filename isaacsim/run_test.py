import argparse
import asyncio
import csv
import os
import time
import numpy as np
import redis
import pika
from datetime import datetime

# Isaac Sim imports (assume running inside Isaac Sim Python environment)
try:
    from omni.isaac.kit import SimulationApp
    from omni.isaac.core import World
    from omni.isaac.sensor import _sensor
except ImportError:
    print("This script must be run inside the Isaac Sim Python environment.")
    exit(1)

# --- Config ---
REDIS_HOST = os.getenv('REDIS_HOST', 'localhost')
REDIS_PORT = int(os.getenv('REDIS_PORT', 6379))
RABBITMQ_HOST = os.getenv('RABBITMQ_HOST', 'localhost')
RABBITMQ_QUEUE = os.getenv('RABBITMQ_QUEUE', 'isaacsim-test-commands')
CSV_LOG = os.getenv('CSV_LOG', 'simulation_events.csv')

# --- Isaac Sim Setup ---
def setup_simulation(usd_path, sensor_config):
    sim_app = SimulationApp({"headless": True})
    world = World()
    world.scene.add_default_ground_plane()
    world.scene.add_usd(usd_path)
    # Setup LiDAR sensor (simplified, real config may differ)
    lidar = _sensor.acquire_lidar_sensor(sensor_config['name'])
    lidar.initialize(sensor_config)
    return sim_app, world, lidar

# --- Redis Publisher ---
def publish_lidar_data(redis_client, stream_name, frame, timestamp, points):
    data = {
        "frame": frame,
        "timestamp": timestamp,
        "points": np.array(points).tolist()
    }
    redis_client.xadd(stream_name, {"data": str(data)})

# --- RabbitMQ Listener ---
def listen_for_commands(callback):
    connection = pika.BlockingConnection(pika.ConnectionParameters(host=RABBITMQ_HOST))
    channel = connection.channel()
    channel.queue_declare(queue=RABBITMQ_QUEUE)
    for method_frame, properties, body in channel.consume(RABBITMQ_QUEUE, inactivity_timeout=1):
        if body:
            callback(body.decode())
        if method_frame:
            channel.basic_ack(method_frame.delivery_tag)
        if not body:
            break
    connection.close()

# --- Main Simulation Loop ---
def run_simulation(usd_path, sensor_config, stream_name, save_npy=False, save_bag=False):
    sim_app, world, lidar = setup_simulation(usd_path, sensor_config)
    redis_client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT)
    frame = 0
    npy_frames = []
    csv_file = open(CSV_LOG, 'w', newline='')
    csv_writer = csv.writer(csv_file)
    csv_writer.writerow(['frame', 'timestamp', 'event'])
    running = True

    def command_callback(cmd):
        nonlocal running
        csv_writer.writerow([frame, datetime.now().isoformat(), f'Command: {cmd}'])
        if cmd == 'stop':
            running = False
        elif cmd == 'inject_fault':
            csv_writer.writerow([frame, datetime.now().isoformat(), 'Fault injected'])

    while running:
        world.step(render=True)
        timestamp = int(time.time() * 1000)
        points = lidar.get_point_cloud()
        publish_lidar_data(redis_client, stream_name, frame, timestamp, points)
        csv_writer.writerow([frame, timestamp, 'Frame published'])
        if save_npy:
            npy_frames.append(points)
        # Listen for commands (non-blocking)
        listen_for_commands(command_callback)
        frame += 1
        if frame > 1000:  # Safety stop
            break
    if save_npy:
        np.save('lidar_frames.npy', np.array(npy_frames))
    # Optionally save to .bag (not implemented)
    csv_file.close()
    sim_app.close()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Isaac Sim test with LiDAR sensor and telemetry streaming.")
    parser.add_argument('--usd', required=True, help='Path to USD scene file')
    parser.add_argument('--stream', default='test-lidar', help='Redis stream name')
    parser.add_argument('--save-npy', action='store_true', help='Save LiDAR frames to .npy file')
    parser.add_argument('--save-bag', action='store_true', help='Save LiDAR frames to .bag file (not implemented)')
    args = parser.parse_args()

    # Example sensor config (should be loaded from test case in real use)
    sensor_config = {
        'name': 'TestLidar',
        'horizontal_fov': 360,
        'vertical_fov': 30,
        'horizontal_resolution': 0.2,
        'vertical_resolution': 1.0,
        'range': 100.0,
        'frequency': 10
    }

    run_simulation(args.usd, sensor_config, args.stream, save_npy=args.save_npy, save_bag=args.save_bag) 