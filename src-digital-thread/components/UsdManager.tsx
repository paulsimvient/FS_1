import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "/api/usd";

export default function UsdManager() {
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>("");
  const [range, setRange] = useState<number>(100);
  const [fov, setFov] = useState<number>(90);
  const [temperature, setTemperature] = useState<number>(25);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    fetchFiles();
  }, []);

  useEffect(() => {
    if (!selectedFile) return;
    axios.get(`${API_BASE}/${selectedFile}/params`)
      .then(res => {
        setRange(res.data.range ?? 100);
        setFov(res.data.horizontalFov ?? 90);
        setTemperature(res.data.temperature ?? 25);
      })
      .catch(() => setMessage("Failed to fetch USD parameters"));
  }, [selectedFile]);

  const fetchFiles = async () => {
    try {
      const res = await axios.get(`${API_BASE}/list`);
      setFiles(res.data);
    } catch (err) {
      setMessage("Failed to fetch USD files");
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    const formData = new FormData();
    formData.append("file", uploadFile);
    try {
      await axios.post(`${API_BASE}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("Upload successful");
      setUploadFile(null);
      fetchFiles();
    } catch (err) {
      setMessage("Upload failed");
    }
  };

  const handleUpdate = async () => {
    if (!selectedFile) return;
    try {
      await axios.put(`${API_BASE}/${selectedFile}`, {
        sensor_path: "/World/LidarSensor",
        range,
        fov,
        weather: { temperature },
      });
      setMessage("USD updated!");
    } catch (err) {
      setMessage("Update failed");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-4 space-y-6">
      <h2 className="text-xl font-bold mb-2">USD File Manager</h2>
      {message && <div className="mb-2 text-blue-600">{message}</div>}
      <form onSubmit={handleUpload} className="flex items-center gap-2 mb-4">
        <input
          type="file"
          accept=".usd"
          onChange={e => setUploadFile(e.target.files ? e.target.files[0] : null)}
        />
        <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded">Upload</button>
      </form>
      <div>
        <label className="block font-medium mb-1">Available USD Files</label>
        <select
          value={selectedFile}
          onChange={e => setSelectedFile(e.target.value)}
          className="w-full p-2 border rounded mb-4"
        >
          <option value="">Select a file...</option>
          {files.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>
      {selectedFile && (
        <div className="space-y-2 border rounded p-4 bg-gray-50">
          <div>
            <label>Range: </label>
            <input
              type="number"
              value={range}
              onChange={e => setRange(Number(e.target.value))}
              className="border p-1 rounded w-24"
            />
          </div>
          <div>
            <label>FOV: </label>
            <input
              type="number"
              value={fov}
              onChange={e => setFov(Number(e.target.value))}
              className="border p-1 rounded w-24"
            />
          </div>
          <div>
            <label>Temperature: </label>
            <input
              type="number"
              value={temperature}
              onChange={e => setTemperature(Number(e.target.value))}
              className="border p-1 rounded w-24"
            />
          </div>
          <button
            onClick={handleUpdate}
            className="mt-2 px-4 py-1 bg-green-600 text-white rounded"
          >
            Update USD
          </button>
        </div>
      )}
    </div>
  );
} 