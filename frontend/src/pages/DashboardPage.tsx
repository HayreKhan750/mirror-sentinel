import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart2, CheckCircle, AlertTriangle, Clock } from 'lucide-react'

export default function DashboardPage() {
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    axios.get('/api/analyze').then(r => setReports(r.data.reports ?? []))
  }, [])

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Forensic Reports</h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-3xl font-bold text-white">{reports.length}</div>
          <div className="text-sm text-gray-400 mt-1">Total Analyses</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-400">{reports.filter(r => r.overallVerdict === 'Authentic').length}</div>
          <div className="text-sm text-gray-400 mt-1">Authentic</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-red-400">{reports.filter(r => r.overallVerdict === 'Synthetic').length}</div>
          <div className="text-sm text-gray-400 mt-1">Synthetic/Deepfake</div>
        </div>
      </div>
      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="card text-center py-12 text-gray-500">No reports yet. Analyze some content to get started.</div>
        ) : reports.map((r: any) => (
          <div key={r.id} className="card flex items-center justify-between">
            <div className="flex items-center gap-3">
              {r.status === 'complete' ? (r.overallVerdict === 'Authentic' ? <CheckCircle className="w-5 h-5 text-green-400" /> : <AlertTriangle className="w-5 h-5 text-red-400" />) : <Clock className="w-5 h-5 text-yellow-400" />}
              <div>
                <div className="text-white font-medium">{r.filename ?? r.id?.slice(0, 8)}</div>
                <div className="text-xs text-gray-500">{r.type} · {new Date(r.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {r.overallVerdict && (
                <span className={`badge ${r.overallVerdict === 'Authentic' ? 'badge-green' : r.overallVerdict === 'Synthetic' ? 'badge-red' : 'badge-yellow'}`}>
                  {r.overallVerdict}
                </span>
              )}
              {r.confidenceScore && <span className="text-sm text-gray-400">{r.confidenceScore}%</span>}
              <span className={`badge ${r.status === 'complete' ? 'badge-green' : r.status === 'failed' ? 'badge-red' : 'badge-yellow'}`}>{r.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
