import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Alert from '../../components/Alert'

export default function AdminLogs() {
  const [logs, setLogs] = useState([])
  const [error, setError] = useState('')
  const [reportMsg, setReportMsg] = useState('')

  useEffect(() => {
    api
      .getLogs()
      .then((data) => setLogs(data.logs || []))
      .catch((err) => setError(err.message))
  }, [])

  const handleReport = async () => {
    setError('')
    try {
      const data = await api.generateReport()
      setReportMsg(data.message + ': ' + data.filename)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <Alert message={error} onClose={() => setError('')} />
      <Alert type="success" message={reportMsg} onClose={() => setReportMsg('')} />

      <div className="toolbar">
        <button type="button" className="btn btn-primary" onClick={handleReport}>
          Hisobot yaratish
        </button>
      </div>

      <div className="card logs-list">
        {logs.length === 0 ? (
          <p className="muted">Loglar topilmadi</p>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="log-item">{log}</div>
          ))
        )}
      </div>
    </div>
  )
}
