// NOTE: You may need to install chart.js: npm install chart.js
import React, { useEffect, useRef, useState } from 'react';
import type { Chart as ChartType } from 'chart.js';
import { Chart, LineController, LineElement, PointElement, LinearScale, Title, CategoryScale } from 'chart.js';
import { useTelemetryDirectory } from '../contexts/TelemetryDirectoryContext';

Chart.register(LineController, LineElement, PointElement, LinearScale, Title, CategoryScale);

interface TelemetryFrame {
  frame: number;
  timestamp: number;
  points: number[][];
}

const TelemetryChart: React.FC<{ wsUrl?: string; restUrl?: string }> = ({ wsUrl, restUrl }) => {
  const { telemetryDirectory } = useTelemetryDirectory();
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const [frames, setFrames] = useState<TelemetryFrame[]>([]);
  const chartInstance = useRef<ChartType | null>(null);

  // If wsUrl/restUrl not provided, use telemetryDirectory to construct default URLs
  const effectiveRestUrl = restUrl || `${telemetryDirectory}/telemetry-data.json`;
  const effectiveWsUrl = wsUrl || undefined; // If you have a default ws path, use it here

  // WebSocket or REST polling
  useEffect(() => {
    let ws: WebSocket | null = null;
    let polling: ReturnType<typeof setInterval> | null = null;

    const handleFrame = (frame: TelemetryFrame) => {
      setFrames(prev => {
        const updated = [...prev, frame].slice(-100); // keep last 100 frames
        return updated;
      });
    };

    if (effectiveWsUrl) {
      ws = new WebSocket(effectiveWsUrl);
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.frame !== undefined && data.points) {
            handleFrame(data);
          }
        } catch {}
      };
    } else if (effectiveRestUrl) {
      polling = setInterval(async () => {
        const res = await fetch(effectiveRestUrl);
        const data = await res.json();
        if (Array.isArray(data)) {
          data.forEach((frame: TelemetryFrame) => handleFrame(frame));
        }
      }, 1000);
    }
    return () => {
      if (ws) ws.close();
      if (polling) clearInterval(polling);
    };
  }, [effectiveWsUrl, effectiveRestUrl]);

  // Chart.js rendering
  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }
    chartInstance.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels: frames.map(f => f.frame),
        datasets: [
          {
            label: 'Points per Frame',
            data: frames.map(f => f.points.length),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.2)',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Live LiDAR Telemetry',
          },
        },
        scales: {
          x: {
            title: { display: true, text: 'Frame' },
          },
          y: {
            title: { display: true, text: 'Points' },
            beginAtZero: true,
          },
        },
      },
    });
    // eslint-disable-next-line
  }, [frames]);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-900">Live Telemetry</h2>
      <canvas ref={chartRef} height={200} />
    </div>
  );
};

export default TelemetryChart; 