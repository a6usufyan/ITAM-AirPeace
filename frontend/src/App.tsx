import { useEffect, useState } from 'react'
import './App.css'

interface ApiResponse {
  success: boolean
  message: string
  application: string
}

function App() {
  const [apiData, setApiData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function checkApi() {
      try {
        const response = await fetch('/api/health')

        if (!response.ok) {
          throw new Error('Could not connect to the backend.')
        }

        const data: ApiResponse = await response.json()
        setApiData(data)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'An unexpected error occurred.'
        )
      } finally {
        setLoading(false)
      }
    }

    checkApi()
  }, [])

  return (
    <main>
      <h1>Air Peace ITAM</h1>
      <p>IT Asset Management System</p>

      <section>
        <h2>Backend Connection</h2>

        {loading && <p>Connecting to Laravel...</p>}

        {error && <p>Connection failed: {error}</p>}

        {apiData && (
          <>
            <p>Backend: Connected</p>
            <p>{apiData.message}</p>
            <p>Application: {apiData.application}</p>
          </>
        )}
      </section>
    </main>
  )
}

export default App
