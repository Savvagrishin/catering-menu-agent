import { useState, useCallback } from 'react'

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

const UNITS = ['kg', 'g', 'litres', 'ml', 'pieces', 'packets', 'crates', 'dozen', 'bags', 'boxes']

const DEFAULT_INVENTORY = [
  { id: 1, name: 'Basmati Rice',       qty: 45,  unit: 'kg',     threshold: 50,  category: 'Grains' },
  { id: 2, name: 'Refined Oil',        qty: 8,   unit: 'litres', threshold: 20,  category: 'Oils' },
  { id: 3, name: 'Onions',             qty: 30,  unit: 'kg',     threshold: 25,  category: 'Vegetables' },
  { id: 4, name: 'Tomatoes',           qty: 5,   unit: 'kg',     threshold: 15,  category: 'Vegetables' },
  { id: 5, name: 'Paneer',             qty: 3,   unit: 'kg',     threshold: 10,  category: 'Dairy' },
  { id: 6, name: 'Chicken',            qty: 0,   unit: 'kg',     threshold: 20,  category: 'Proteins' },
  { id: 7, name: 'Mixed Spices',       qty: 2,   unit: 'kg',     threshold: 3,   category: 'Spices' },
  { id: 8, name: 'Flour (Maida)',      qty: 25,  unit: 'kg',     threshold: 15,  category: 'Grains' },
  { id: 9, name: 'Milk',              qty: 10,  unit: 'litres', threshold: 20,  category: 'Dairy' },
  { id: 10, name: 'Green Vegetables', qty: 8,   unit: 'kg',     threshold: 10,  category: 'Vegetables' },
]

let nextId = 11

function getStatus(qty, threshold) {
  if (qty === 0) return 'critical'
  if (qty < threshold) return 'low'
  return 'ok'
}

function getStatusLabel(qty, threshold) {
  if (qty === 0) return 'OUT OF STOCK'
  if (qty < threshold) return 'LOW'
  return 'OK'
}

export default function App() {
  const [apiKey, setApiKey] = useState('')
  const [inventory, setInventory] = useState(DEFAULT_INVENTORY)
  const [eventContext, setEventContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const stats = {
    total: inventory.length,
    ok: inventory.filter(i => getStatus(i.qty, i.threshold) === 'ok').length,
    low: inventory.filter(i => getStatus(i.qty, i.threshold) === 'low').length,
    critical: inventory.filter(i => getStatus(i.qty, i.threshold) === 'critical').length,
  }

  const addRow = () => {
    setInventory(prev => [...prev, {
      id: nextId++, name: '', qty: 0, unit: 'kg', threshold: 10, category: 'General'
    }])
  }

  const updateRow = (id, field, value) => {
    setInventory(prev => prev.map(item =>
      item.id === id ? { ...item, [field]: field === 'qty' || field === 'threshold' ? Number(value) : value } : item
    ))
  }

  const deleteRow = (id) => {
    setInventory(prev => prev.filter(item => item.id !== id))
  }

  const buildPrompt = useCallback(() => {
    const inventoryText = inventory.map(item => {
      const status = getStatusLabel(item.qty, item.threshold)
      return `- ${item.name} (${item.category}): ${item.qty} ${item.unit} | Threshold: ${item.threshold} ${item.unit} | Status: ${status}`
    }).join('\n')

    return `You are an expert AI Inventory Manager for a professional catering company. Analyse the current inventory data and generate a comprehensive restocking and inventory management report.

${eventContext ? `UPCOMING EVENT CONTEXT: ${eventContext}\n` : ''}

CURRENT INVENTORY:
${inventoryText}

Generate a detailed inventory analysis report with the following sections:

## 🚨 CRITICAL ALERTS
List items that are out of stock or critically low. For each, specify urgency level and immediate action required.

## ⚠️ LOW STOCK WARNINGS
Items below threshold. Recommend reorder quantities based on typical catering usage patterns.

## ✅ STOCK STATUS SUMMARY
Overall inventory health assessment with a percentage score.

## 🛒 PRIORITISED RESTOCKING LIST
A ranked shopping list with:
- Item name
- Recommended reorder quantity
- Estimated cost (in ₹, based on typical Indian market rates)
- Suggested supplier type (wholesale market / local vendor / online)

## 📊 CONSUMPTION FORECAST
Based on typical catering operations, estimate how long current stock will last and predict next restock date.

## 💡 OPTIMISATION RECOMMENDATIONS
Smart suggestions to reduce wastage, improve storage, and optimise procurement cycles.

## 📋 TOTAL RESTOCKING BUDGET ESTIMATE
Provide a total estimated budget to bring all items to optimal levels.

Be specific, use Indian market pricing, and format clearly. Prioritise by urgency.`
  }, [inventory, eventContext])

  const handleAnalyse = async () => {
    if (!apiKey) return setError('Please enter your Gemini API key.')
    if (inventory.length === 0) return setError('Add at least one inventory item.')
    setError('')
    setLoading(true)
    setResult(null)

    try {
      const res = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: buildPrompt() }]
          }],
          generationConfig: {
            temperature: 0.6,
            maxOutputTokens: 2048,
          }
        })
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error?.message || 'Gemini API error')
      }

      const data = await res.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) throw new Error('No response from Gemini')
      setResult(text)
    } catch (err) {
      setError(`Error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const renderResult = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) return <h2 key={i}>{line.replace('## ', '')}</h2>
      if (line.startsWith('### ')) return <h3 key={i}>{line.replace('### ', '')}</h3>
      return <p key={i}>{line}</p>
    })
  }

  return (
    <div className="app">
      {/* Header */}
      <div className="header">
        <div className="header-top">
          <span className="badge">CATERMIND</span>
          <span className="agent-id">AGENT_02 · INVENTORY</span>
        </div>
        <h1>INVENTORY <span>INTELLIGENCE</span></h1>
        <p>// real-time stock monitoring · ai-powered restocking alerts</p>
      </div>

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat total">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Items</div>
        </div>
        <div className="stat ok">
          <div className="stat-value">{stats.ok}</div>
          <div className="stat-label">In Stock</div>
        </div>
        <div className="stat warn">
          <div className="stat-value">{stats.low}</div>
          <div className="stat-label">Low Stock</div>
        </div>
        <div className="stat crit">
          <div className="stat-value">{stats.critical}</div>
          <div className="stat-label">Critical</div>
        </div>
      </div>

      {!result ? (
        <>
          {/* API Config */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">// API Configuration</div>
            </div>
            <div className="api-row">
              <div className="form-group">
                <label>Gemini API Key (Free Tier)</label>
                <p className="api-note">
                  Get free key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">aistudio.google.com</a> · Gemini 1.5 Flash · No credit card required
                </p>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Upcoming Event Context (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Wedding for 200 guests on Saturday — heavy Indian menu"
                value={eventContext}
                onChange={e => setEventContext(e.target.value)}
              />
            </div>
          </div>

          {/* Inventory Table */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">// Live Inventory</div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-dim)' }}>
                {inventory.length} items tracked
              </span>
            </div>

            <table className="inv-table">
              <thead>
                <tr>
                  <th>Ingredient / Item</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Threshold</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => {
                  const status = getStatus(item.qty, item.threshold)
                  const label = getStatusLabel(item.qty, item.threshold)
                  return (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="text"
                          value={item.name}
                          placeholder="Item name"
                          onChange={e => updateRow(item.id, 'name', e.target.value)}
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          value={item.category}
                          placeholder="Category"
                          onChange={e => updateRow(item.id, 'category', e.target.value)}
                          style={{ width: 90 }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.qty}
                          min="0"
                          onChange={e => updateRow(item.id, 'qty', e.target.value)}
                          style={{ width: 70 }}
                        />
                      </td>
                      <td>
                        <select
                          value={item.unit}
                          onChange={e => updateRow(item.id, 'unit', e.target.value)}
                          style={{ width: 80 }}
                        >
                          {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.threshold}
                          min="0"
                          onChange={e => updateRow(item.id, 'threshold', e.target.value)}
                          style={{ width: 70 }}
                        />
                      </td>
                      <td>
                        <span className={`status-pill ${status}`}>{label}</span>
                      </td>
                      <td>
                        <button className="btn-delete" onClick={() => deleteRow(item.id)}>✕</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="btn-row">
              <button className="btn-add" onClick={addRow}>+ ADD ITEM</button>
              <button
                className="btn-analyse"
                onClick={handleAnalyse}
                disabled={loading}
              >
                {loading ? 'ANALYSING...' : '▶ RUN INVENTORY ANALYSIS'}
              </button>
            </div>

            {error && <div className="error">⚠ {error}</div>}
          </div>

          {loading && (
            <div className="loading">
              <div className="loading-bar"><div className="loading-bar-fill" /></div>
              <p>SCANNING INVENTORY · AI ANALYSIS IN PROGRESS...</p>
            </div>
          )}
        </>
      ) : (
        <div className="result-card">
          <div className="result-header">
            <div className="result-title">▶ INVENTORY ANALYSIS REPORT</div>
            <div className="result-ts">{new Date().toLocaleString('en-IN')}</div>
          </div>
          <div className="result-content">{renderResult(result)}</div>
          <button className="btn-reset" onClick={() => setResult(null)}>← BACK TO INVENTORY</button>
        </div>
      )}

      <div className="footer">
        CATERMIND · AGENT 02 · POWERED BY GOOGLE GEMINI 1.5 FLASH
      </div>
    </div>
  )
}
