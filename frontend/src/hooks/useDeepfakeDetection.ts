import { useState } from 'react';
import axios from 'axios';

export const useDeepfakeDetection = () => {
  const [analysis, setAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const detect = async (file: File) => {
    setAnalyzing(true);
    const formData = new FormData();
    formData.append('video', file);
    try {
      const res = await axios.post('/api/detect/deepfake', formData);
      setAnalysis(res.data);
    } finally {
      setAnalyzing(false);
    }
  };

  return { analysis, analyzing, detect };
};
