import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AppSettings() {
  const [settings, setSettings] = useState({ scenario_data_dir: "", recording_data_dir: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get("/api/settings").then(res => setSettings(res.data));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    await axios.post("/api/settings", settings);
    setMessage("Settings saved!");
  };

  return (
    <div className="max-w-xl mx-auto p-4 space-y-4">
      <h2 className="text-xl font-bold mb-2">App Settings</h2>
      <div>
        <label className="block font-medium mb-1">Scenario Data Directory:</label>
        <input
          name="scenario_data_dir"
          value={settings.scenario_data_dir}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-2"
        />
      </div>
      <div>
        <label className="block font-medium mb-1">Recording Data Directory:</label>
        <input
          name="recording_data_dir"
          value={settings.recording_data_dir}
          onChange={handleChange}
          className="w-full p-2 border rounded mb-2"
        />
      </div>
      <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
      {message && <div className="text-green-600 mt-2">{message}</div>}
    </div>
  );
} 