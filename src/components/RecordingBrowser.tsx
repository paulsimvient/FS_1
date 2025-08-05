import React, { useEffect, useState } from "react";
import axios from "axios";
import Papa from "papaparse";

interface CsvPreview {
  data: string[][];
  file: string;
}

export default function RecordingBrowser() {
  const [files, setFiles] = useState<string[]>([]);
  const [csvPreview, setCsvPreview] = useState<CsvPreview | null>(null);
  useEffect(() => {
    axios.get("/api/recordings/list").then(res => setFiles(res.data));
  }, []);

  const handleCsvPreview = (file: string) => {
    axios.get(`/api/recordings/${file}`, { responseType: "blob" }).then(res => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        const parsed = Papa.parse<string[]>(text, { skipEmptyLines: true });
        setCsvPreview({ data: parsed.data as string[][], file });
      };
      reader.readAsText(res.data);
    });
  };

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-2">Simulation Recordings</h2>
      <ul>
        {files.map(f => (
          <li key={f} className="mb-4">
            {f} <a href={`/api/recordings/${f}`} download className="text-blue-600 underline">Download</a>
            {/\.(png|jpg|jpeg|gif)$/i.test(f) && (
              <img src={`/api/recordings/${f}`} alt={f} style={{ maxWidth: 200, display: "block", marginTop: 4 }} />
            )}
            {/\.csv$/i.test(f) && (
              <button
                className="ml-2 px-2 py-1 bg-gray-200 rounded text-sm"
                onClick={() => handleCsvPreview(f)}
              >
                Preview CSV
              </button>
            )}
            {/\.(ply|pcd|las)$/i.test(f) && (
              <div className="mt-2 text-yellow-700">Point cloud preview coming soon!</div>
            )}
          </li>
        ))}
      </ul>
      {csvPreview && (
        <div className="mt-4 bg-white border rounded p-2 overflow-auto">
          <div className="mb-2 font-semibold">Preview: {csvPreview.file}</div>
          <table className="text-xs border-collapse">
            <tbody>
              {csvPreview.data.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j} className="border px-1 py-0.5">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button className="mt-2 text-blue-600 underline" onClick={() => setCsvPreview(null)}>Close Preview</button>
        </div>
      )}
    </div>
  );
} 