import React, { useEffect, useRef, useState } from 'react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  Title, 
  Tooltip, 
  Legend,
  ChartData,
  ChartOptions
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface TelemetryData {
  timestamp: number;
  quality_score: number;
  frame_interval?: number;
  [key: string]: any;
}

interface FileStats {
  total_files: number;
  total_size_bytes: number;
  sensor_files: Record<string, {
    count: number;
    total_size_bytes: number;
    files: Array<{
      name: string;
      size_bytes: number;
      modified: string;
    }>;
  }>;
  last_modified: string | null;
}

const TelemetryGraphsPage: React.FC = () => {
  const [fileStats, setFileStats] = useState<FileStats | null>(null);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileData, setFileData] = useState<TelemetryData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch available files on mount
  useEffect(() => {
    fetch('/api/telemetry/files/stats')
      .then(res => res.json())
      .then(data => setFileStats(data))
      .catch(err => {
        console.error('Error fetching file stats:', err);
        setError('Failed to load file statistics');
      });
  }, []);

  // Load and process file data when a file is selected
  useEffect(() => {
    if (!selectedFile) {
      setFileData([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    fetch(`/api/telemetry/files/load?filename=${encodeURIComponent(selectedFile)}`)
      .then(res => res.json())
      .then(data => {
        if (data.data) {
          // Process the data to calculate frame intervals
          const processedData = processTelemetryData(data.data);
          setFileData(processedData);
        } else {
          setError('No data found in file');
        }
      })
      .catch(err => {
        console.error('Error loading file data:', err);
        setError('Failed to load file data');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [selectedFile]);

  const processTelemetryData = (rawData: any[]): TelemetryData[] => {
    // Convert to proper format and calculate frame intervals
    const processed = rawData.map((item, index) => {
      const timestamp = typeof item.timestamp === 'number' ? item.timestamp : 
                       new Date(item.timestamp).getTime() / 1000;
      
      return {
        timestamp,
        quality_score: item.quality_score || 0,
        ...item
      };
    });

    // Calculate frame intervals
    for (let i = 1; i < processed.length; i++) {
      processed[i].frame_interval = processed[i].timestamp - processed[i-1].timestamp;
    }

    return processed.sort((a, b) => a.timestamp - b.timestamp);
  };

  // Chart 1: Quality Score Over Time
  const qualityScoreData: ChartData<'line'> = {
    labels: fileData.map(d => new Date(d.timestamp * 1000).toLocaleTimeString()),
    datasets: [
      {
        label: 'Quality Score',
        data: fileData.map(d => d.quality_score),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.1,
      }
    ]
  };

  const qualityScoreOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Quality Score Over Time',
        color: '#f3f4f6',
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        labels: { color: '#f3f4f6' }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' }
      },
      y: {
        title: {
          display: true,
          text: 'Quality Score',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' },
        beginAtZero: true,
        max: 100
      }
    }
  };

  // Chart 2: Frame Interval Over Time
  const frameIntervalData: ChartData<'line'> = {
    labels: fileData.slice(1).map(d => new Date(d.timestamp * 1000).toLocaleTimeString()),
    datasets: [
      {
        label: 'Frame Interval (s)',
        data: fileData.slice(1).map(d => d.frame_interval || 0),
        borderColor: 'rgb(245, 158, 11)',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        fill: false,
        tension: 0.1,
      },
      {
        label: 'Expected 30 FPS (0.033s)',
        data: fileData.slice(1).map(() => 1/30),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0,
      }
    ]
  };

  const frameIntervalOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Frame Interval Over Time',
        color: '#f3f4f6',
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        labels: { color: '#f3f4f6' }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' }
      },
      y: {
        title: {
          display: true,
          text: 'Interval (s)',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' },
        beginAtZero: true
      }
    }
  };

  // Chart 3: Histogram of Quality Scores
  const createHistogramData = (data: number[], bins: number = 20) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const binSize = (max - min) / bins;
    
    const histogram = new Array(bins).fill(0);
    const labels = [];
    
    for (let i = 0; i < bins; i++) {
      const binStart = min + i * binSize;
      const binEnd = min + (i + 1) * binSize;
      labels.push(`${binStart.toFixed(1)}-${binEnd.toFixed(1)}`);
      
      data.forEach(value => {
        if (value >= binStart && value < binEnd) {
          histogram[i]++;
        }
      });
    }
    
    return { labels, data: histogram };
  };

  const qualityScores = fileData.map(d => d.quality_score).filter(score => score !== undefined);
  const histogramData = createHistogramData(qualityScores);

  const histogramChartData: ChartData<'bar'> = {
    labels: histogramData.labels,
    datasets: [
      {
        label: 'Frame Count',
        data: histogramData.data,
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 1,
      }
    ]
  };

  const histogramOptions: ChartOptions<'bar'> = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Histogram of Quality Scores',
        color: '#f3f4f6',
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        labels: { color: '#f3f4f6' }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Quality Score Range',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' }
      },
      y: {
        title: {
          display: true,
          text: 'Frame Count',
          color: '#f3f4f6'
        },
        ticks: { color: '#9ca3af' },
        grid: { color: '#374151' },
        beginAtZero: true
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-foundry-100 mb-2">Telemetry Data Analysis</h1>
        <p className="text-foundry-400 mb-6">
          Analyze telemetry JSONL files with quality scores, frame intervals, and statistical distributions.
        </p>

        {/* File picker */}
        <div className="mb-6">
          <label className="block text-foundry-300 mb-2 font-medium">Select Telemetry File:</label>
          <select
            className="bg-foundry-800 text-foundry-100 rounded px-3 py-2 w-full max-w-md border border-foundry-700 focus:border-accent-500 focus:ring-1 focus:ring-accent-500"
            value={selectedFile || ''}
            onChange={e => setSelectedFile(e.target.value)}
          >
            <option value="">-- Choose a file --</option>
            {fileStats && Object.entries(fileStats.sensor_files).flatMap(([sensorId, sensorData]) =>
              sensorData.files.map(file => (
                <option key={file.name} value={file.name}>
                  {file.name} ({sensorId})
                </option>
              ))
            )}
          </select>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800/50 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {isLoading && (
          <div className="mb-6 p-4 bg-blue-900/20 border border-blue-800/50 rounded-lg">
            <p className="text-blue-400">Loading and processing file data...</p>
          </div>
        )}

        {fileData.length > 0 && (
          <div className="space-y-8">
            {/* Quality Score Over Time */}
            <div className="bg-foundry-800 rounded-lg p-6 shadow">
              <Line data={qualityScoreData} options={qualityScoreOptions} />
            </div>

            {/* Frame Interval Over Time */}
            <div className="bg-foundry-800 rounded-lg p-6 shadow">
              <Line data={frameIntervalData} options={frameIntervalOptions} />
            </div>

            {/* Histogram of Quality Scores */}
            <div className="bg-foundry-800 rounded-lg p-6 shadow">
              <Bar data={histogramChartData} options={histogramOptions} />
            </div>

            {/* Summary Statistics */}
            <div className="bg-foundry-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foundry-100 mb-4">Summary Statistics</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-foundry-700 rounded-lg p-4">
                  <div className="text-sm text-foundry-400">Total Frames</div>
                  <div className="text-2xl font-bold text-foundry-100">{fileData.length}</div>
                </div>
                <div className="bg-foundry-700 rounded-lg p-4">
                  <div className="text-sm text-foundry-400">Avg Quality Score</div>
                  <div className="text-2xl font-bold text-foundry-100">
                    {(fileData.reduce((sum, d) => sum + d.quality_score, 0) / fileData.length).toFixed(1)}
                  </div>
                </div>
                <div className="bg-foundry-700 rounded-lg p-4">
                  <div className="text-sm text-foundry-400">Avg Frame Interval</div>
                  <div className="text-2xl font-bold text-foundry-100">
                    {(fileData.slice(1).reduce((sum, d) => sum + (d.frame_interval || 0), 0) / (fileData.length - 1)).toFixed(3)}s
                  </div>
                </div>
                <div className="bg-foundry-700 rounded-lg p-4">
                  <div className="text-sm text-foundry-400">Duration</div>
                  <div className="text-2xl font-bold text-foundry-100">
                    {((fileData[fileData.length - 1]?.timestamp || 0) - (fileData[0]?.timestamp || 0)).toFixed(1)}s
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TelemetryGraphsPage; 