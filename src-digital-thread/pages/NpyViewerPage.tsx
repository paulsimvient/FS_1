import React from 'react';
import NpyViewer from '../components/NpyViewer';

const NpyViewerPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-900">
      <div className="container mx-auto py-8">
        <NpyViewer />
      </div>
    </div>
  );
};

export default NpyViewerPage; 