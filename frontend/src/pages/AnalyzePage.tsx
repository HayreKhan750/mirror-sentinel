import { useState, useRef } from 'react'
import axios from 'axios'
import { Upload, Shield, Loader, CheckCircle, AlertTriangle, Clock } from 'lucide-react'

type MediaType = 'video' | 'image' | 'audio'

export default function AnalyzePage() {
  const [file, setFile] = useState<File | null>(null)
  const [mediaType, setMediaType] = useState<MediaType>('image')
  const [loading, setLoading] = useState(false)
  const [reportId, setReportId] = useState<string | null>(null)
  const [report, setReport] = useState<any>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    if (f.type.startsWith('video/')) setMediaType('video')
    else if (f.type.startsWith('audio/')) setMediaType('audio')
    else setMediaType('image')
  }

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    setReport(null)
    const fd = new FormData()
    fd.append(mediaType === 'audio' ? 'audio' : mediaType, file)
    try {
      const res = await axios.post(`/api/analyze/${mediaType}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      const id = res.data.reportId
      setReportId(id)
      // Poll
      const interval = setInterval(async () => {
        const r = await axios.get(`/api/analyze/${id}`)
        if (r.data.status !== 'processing') {
          clearInterval(interval)
          setReport(r.data)
          setLoading(false)
        }
      }, 2000)
    } catch (e: any) {
      alert(e.response?.data?.error ?? e.message)
      setLoading(false)
    }
  }

  const getVerdictBadge = (verdict: string) => {
    if (!verdict) return null
    if (verdict === 'Authentic') return <span className="badge badge-green">✓ Authentic</span>
    if (verdict === 'Synthetic') return <span className="badge badge-red">✗ Synthetic/Deepfake</span>
    return <span className="badge badge-yellow">? Uncertain</span>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Forensic Analysis</h1>
        <p className="text-gray-400">Upload video, image, or audio for AI-powered deepfake detection</p>
      </div>

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2 space-y-4">
          <div className="card">
            <div className="flex gap-2 mb-4">
              {(['image', 'video', 'audio'] as MediaType[]).map(t => (
                <button key={t} onClick={() => setMediaType(t)}
                  className={`flex-1 py-1.5 rounded text-sm font-medium capitalize transition-colors ${mediaType === t ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div
              className="border-2 border-dashed border-gray-700 hover:border-red-500 rounded-xl p-8 text-center cursor-pointer transition-colors"
              onClick={() => inputRef.current?.click()}
              onDrop={e => { e.preventDefault(); e.dataTransfer.files[0] && handleFile(e.dataTransfer.files[0]) }}
              onDragOver={e => e.preventDefault()}
            >
              <Upload className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              {file ? (
                <div>
                  <div className="text-white font-medium">{file.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              ) : (
                <div>
                  <div className="text-gray-400">Drop {mediaType} here</div>
                  <div className="text-xs text-gray-600 mt-1">Max 500MB for video</div>
                </div>
              )}
            </div>
            <input ref={inputRef} type="file" accept={mediaType === 'video' ? 'video/*' : mediaType === 'audio' ? 'audio/*' : 'image/*'} className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <button className="btn-primary w-full mt-4 flex items-center justify-center gap-2" onClick={analyze} disabled={loading || !file}>
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
              {loading ? 'Analyzing...' : 'Run Forensic Analysis'}
            </button>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-gray-400 uppercase mb-3">Detection Engines</h3>
            {[
              { name: 'Synthetic Video Detector', status: 'nvidia/ai-synthetic-video-detector' },
              { name: 'Frame Artifact Analysis', status: 'llama-3.2-90b-vision' },
              { name: 'Multi-Signal Synthesis', status: 'nemotron-3-ultra-550b' },
              { name: 'Content Safety', status: 'nemotron-3.5-safety' },
            ].map(e => (
              <div key={e.name} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                <span className="text-sm text-gray-300">{e.name}</span>
                <span className="text-xs text-blue-400">{e.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-3">
          {loading && (
            <div className="card flex flex-col items-center justify-center py-16">
              <Loader className="w-10 h-10 text-red-400 animate-spin mb-4" />
              <div className="text-white font-medium">Running Forensic Analysis</div>
              <div className="text-gray-400 text-sm mt-2">Applying 14 NVIDIA NIM detection engines...</div>
            </div>
          )}
          {report && !loading && (
            <div className="card space-y-6">
              <div className="flex items-center gap-3">
                {report.overallVerdict === 'Authentic' ? <CheckCircle className="w-6 h-6 text-green-400" /> : <AlertTriangle className="w-6 h-6 text-red-400" />}
                <div>
                  <h2 className="text-xl font-bold text-white">Forensic Report</h2>
                  <div className="text-sm text-gray-400">{report.filename} · {report.type}</div>
                </div>
                {getVerdictBadge(report.overallVerdict)}
              </div>

              {report.confidenceScore && (
                <div>
                  <div className="text-sm text-gray-400 mb-1">Confidence Score</div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 bg-gray-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${report.overallVerdict === 'Authentic' ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${report.confidenceScore}%` }} />
                    </div>
                    <span className="text-white font-bold">{report.confidenceScore}%</span>
                  </div>
                </div>
              )}

              {report.synthesis && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">Forensic Analysis</h3>
                  <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{report.synthesis}</div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-800">
                <span>Report ID: {report.id?.slice(0, 8)}</span>
                <span>{new Date(report.completedAt ?? report.createdAt).toLocaleString()}</span>
              </div>
            </div>
          )}
          {!loading && !report && (
            <div className="card flex items-center justify-center py-20">
              <div className="text-center">
                <Shield className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                <div className="text-gray-400">Upload a file to begin forensic analysis</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
