import { useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Icon } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import barsData from './data/bars.json'

// Fix for default markers in react-leaflet
const defaultIcon = new Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})



// AI Priority colors (slightly different shades)
const getAIPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high': return 'bg-red-600'
    case 'medium': return 'bg-yellow-600'
    case 'low': return 'bg-green-600'
    default: return 'bg-gray-600'
  }
}

// OpenAI Priority colors (purple shades)
const getOpenAIPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high': return 'bg-purple-600'
    case 'medium': return 'bg-purple-500'
    case 'low': return 'bg-purple-400'
    default: return 'bg-gray-500'
  }
}

// Helper function to format AI reasoning text with line breaks
const formatAIReasoning = (text: string) => {
  if (!text) return text;
  
  // Split by common sentence endings and add line breaks
  return text
    .replace(/([.!?])\s+/g, '$1\n\n') // Add double line breaks after sentences
    .replace(/([;:])\s+/g, '$1\n') // Add single line breaks after colons and semicolons
    .split('\n')
    .map((line, index) => (
      <p key={index} className={index > 0 ? "mt-2" : ""}>
        {line.trim()}
      </p>
    ));
}

function App() {
  const [selectedPriority, setSelectedPriority] = useState<string>('all')
  const [selectedBar, setSelectedBar] = useState<any>(null)
  const [showAIAnalysis, setShowAIAnalysis] = useState<boolean>(false)

  const filteredBars = selectedPriority === 'all' 
    ? barsData.bars 
    : barsData.bars.filter(bar => {
        // Filter by AI priorities instead of manual priority
        if (selectedPriority === 'high') {
          return (bar as any).ai_priority === 'HIGH' || bar.openai_priority === 'HIGH';
        } else if (selectedPriority === 'medium') {
          return (bar as any).ai_priority === 'MEDIUM' || bar.openai_priority === 'MEDIUM';
        } else if (selectedPriority === 'low') {
          return (bar as any).ai_priority === 'LOW' || bar.openai_priority === 'LOW';
        }
        return false;
      })

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white p-3 sm:p-4 shadow-lg select-none">
        <h1 className="text-xl sm:text-2xl font-bold">Denver Sports Bars Tracker</h1>
        <p className="text-blue-100">Map and prioritize bars for your service targeting</p>
      </header>

      {/* Controls */}
      <div className="bg-gray-100 p-4 border-b">
        <div className="flex flex-wrap gap-4 items-start sm:items-center">
          <div className="w-full sm:w-auto">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filter by AI Priority:
            </label>
            <select 
              value={selectedPriority} 
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Bars</option>
              <option value="high">High Priority (AI)</option>
              <option value="medium">Medium Priority (AI)</option>
              <option value="low">Low Priority (AI)</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="checkbox"
              id="showAI"
              checked={showAIAnalysis}
              onChange={(e) => setShowAIAnalysis(e.target.checked)}
              className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded touch-manipulation"
            />
            <label htmlFor="showAI" className="text-sm font-medium text-gray-700">
              Show AI Analysis
            </label>
          </div>
          
          <div className="text-sm text-gray-600 w-full sm:w-auto">
            Showing {filteredBars.length} of {barsData.bars.length} bars
            {showAIAnalysis && (
              <div className="flex flex-wrap gap-4 mt-1">
                <span className="text-blue-600">
                  🤖 {barsData.bars.filter(bar => (bar as any).ai_priority).length} Gemini
                </span>
                <span className="text-purple-600">
                  🧠 {barsData.bars.filter(bar => bar.openai_priority).length} OpenAI
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Map and Sidebar */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Map */}
        <div className="flex-1 h-[60vh] md:h-[calc(100vh-13rem)]">
          <MapContainer
            center={[39.7508, -104.9965]} // Denver center
            zoom={13}
            className="h-full w-full"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {filteredBars.map((bar) => (
              <Marker
                key={bar.id}
                position={[bar.coordinates[0], bar.coordinates[1]]}
                icon={defaultIcon}
                eventHandlers={{
                  click: () => setSelectedBar(bar)
                }}
              >
                <Popup>
                  <div className="p-2">
                    <h3 className="font-bold text-lg">{bar.name}</h3>
                    <p className="text-sm text-gray-600">{bar.address}</p>
                    <p className="text-sm">{bar.phone}</p>
                    <div className="flex items-center gap-2 mt-2">
                      {showAIAnalysis && (bar as any).ai_priority && (
                        <span className={`px-2 py-1 rounded text-xs text-white ${getAIPriorityColor((bar as any).ai_priority)}`}>
                          G: {(bar as any).ai_priority.toUpperCase()}
                        </span>
                      )}
                      {showAIAnalysis && bar.openai_priority && (
                        <span className={`px-2 py-1 rounded text-xs text-white ${getOpenAIPriorityColor(bar.openai_priority)}`}>
                          O: {bar.openai_priority.toUpperCase()}
                        </span>
                      )}
                    </div>
                    {showAIAnalysis && ((bar as any).ai_confidence || bar.openai_confidence) && (
                      <div className="text-xs text-gray-500 mt-1">
                        {(bar as any).ai_confidence && <span>Gemini: {(bar as any).ai_confidence}%</span>}
                        {(bar as any).ai_confidence && bar.openai_confidence && <span> • </span>}
                        {bar.openai_confidence && <span>OpenAI: {bar.openai_confidence}%</span>}
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-80 bg-white border-t md:border-t-0 md:border-l shadow-lg overflow-y-auto max-h-[40vh] md:max-h-none">
          {selectedBar ? (
            <div className="p-4">
              <h2 className="text-xl font-bold mb-4">{selectedBar.name}</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Address:</label>
                  <p className="text-sm">{selectedBar.address}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phone:</label>
                  <p className="text-sm">{selectedBar.phone}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Website:</label>
                  <a href={selectedBar.website} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                    {selectedBar.website}
                  </a>
                </div>
                {showAIAnalysis && ((selectedBar as any).ai_priority || selectedBar.openai_priority) && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">AI Priorities:</label>
                    <div className="flex items-center gap-2 mt-1">
                      {(selectedBar as any).ai_priority && (
                        <span className={`px-2 py-1 rounded text-xs text-white ${getAIPriorityColor((selectedBar as any).ai_priority)}`}>
                          G: {(selectedBar as any).ai_priority.toUpperCase()}
                        </span>
                      )}
                      {selectedBar.openai_priority && (
                        <span className={`px-2 py-1 rounded text-xs text-white ${getOpenAIPriorityColor(selectedBar.openai_priority)}`}>
                          O: {selectedBar.openai_priority.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                )}
                
                {showAIAnalysis && ((selectedBar as any).ai_priority || selectedBar.openai_priority) && (
                  <div className="space-y-3">
                    {/* Gemini Analysis */}
                    {(selectedBar as any).ai_priority && (
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                        <h4 className="text-sm font-semibold text-blue-800 mb-2">🤖 Gemini Analysis</h4>
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs font-medium text-blue-700">Priority:</label>
                            <span className={`ml-2 px-2 py-1 rounded text-xs text-white ${getAIPriorityColor((selectedBar as any).ai_priority)}`}>
                              {(selectedBar as any).ai_priority.toUpperCase()}
                            </span>
                            {(selectedBar as any).ai_confidence && (
                              <span className="ml-2 text-xs text-blue-600">
                                ({(selectedBar as any).ai_confidence}% confidence)
                              </span>
                            )}
                          </div>
                          
                          {(selectedBar as any).ai_reasoning && (
                            <div>
                              <label className="text-xs font-medium text-blue-700">Reasoning:</label>
                              <div className="text-xs text-blue-600 mt-1">
                                {formatAIReasoning((selectedBar as any).ai_reasoning)}
                              </div>
                            </div>
                          )}
                          
                          {(selectedBar as any).ai_key_factors && (selectedBar as any).ai_key_factors.length > 0 && (
                            <div>
                              <label className="text-xs font-medium text-blue-700">Key Factors:</label>
                              <ul className="text-xs text-blue-600 mt-1 list-disc list-inside">
                                {(selectedBar as any).ai_key_factors.map((factor: string, index: number) => (
                                  <li key={index}>{factor}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {(selectedBar as any).ai_sales_notes && (
                            <div>
                              <label className="text-xs font-medium text-blue-700">Sales Notes:</label>
                              <div className="text-xs text-blue-600 mt-1">
                                {formatAIReasoning((selectedBar as any).ai_sales_notes)}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* OpenAI Analysis */}
                    {selectedBar.openai_priority && (
                      <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                        <h4 className="text-sm font-semibold text-purple-800 mb-2">🧠 OpenAI Analysis</h4>
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs font-medium text-purple-700">Priority:</label>
                            <span className={`ml-2 px-2 py-1 rounded text-xs text-white ${getOpenAIPriorityColor(selectedBar.openai_priority)}`}>
                              {selectedBar.openai_priority.toUpperCase()}
                            </span>
                            {selectedBar.openai_confidence && (
                              <span className="ml-2 text-xs text-purple-600">
                                ({selectedBar.openai_confidence}% confidence)
                              </span>
                            )}
                            {selectedBar.openai_opportunity_score && (
                              <span className="ml-2 text-xs text-purple-600">
                                • Opportunity: {selectedBar.openai_opportunity_score}%
                              </span>
                            )}
                          </div>
                          
                          {selectedBar.openai_reasoning && (
                            <div>
                              <label className="text-xs font-medium text-purple-700">Reasoning:</label>
                              <div className="text-xs text-purple-600 mt-1">
                                {formatAIReasoning(selectedBar.openai_reasoning)}
                              </div>
                            </div>
                          )}
                          
                          {selectedBar.openai_key_factors && selectedBar.openai_key_factors.length > 0 && (
                            <div>
                              <label className="text-xs font-medium text-purple-700">Key Factors:</label>
                              <ul className="text-xs text-purple-600 mt-1 list-disc list-inside">
                                {selectedBar.openai_key_factors.map((factor: string, index: number) => (
                                  <li key={index}>{factor}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          
                          {selectedBar.openai_sales_notes && (
                            <div>
                              <label className="text-xs font-medium text-purple-700">Sales Strategy:</label>
                              <div className="text-xs text-purple-600 mt-1">
                                {formatAIReasoning(selectedBar.openai_sales_notes)}
                              </div>
                            </div>
                          )}

                          {selectedBar.openai_risk_factors && selectedBar.openai_risk_factors.length > 0 && (
                            <div>
                              <label className="text-xs font-medium text-purple-700">Risk Factors:</label>
                              <ul className="text-xs text-purple-600 mt-1 list-disc list-inside">
                                {selectedBar.openai_risk_factors.map((risk: string, index: number) => (
                                  <li key={index}>{risk}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* AI Comparison Summary */}
                    {(selectedBar as any).ai_priority && selectedBar.openai_priority && (
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-800 mb-2">⚖️ AI Comparison</h4>
                        <div className="text-xs text-gray-600">
                          <p>
                            <strong>Gemini:</strong> {(selectedBar as any).ai_priority.toUpperCase()} 
                            {(selectedBar as any).ai_confidence && ` (${(selectedBar as any).ai_confidence}%)`}
                          </p>
                          <p>
                            <strong>OpenAI:</strong> {selectedBar.openai_priority.toUpperCase()} 
                            {selectedBar.openai_confidence && ` (${selectedBar.openai_confidence}%)`}
                          </p>
                          {(selectedBar as any).ai_priority === selectedBar.openai_priority ? (
                            <p className="text-green-600 font-medium">✅ Both AIs agree on priority</p>
                          ) : (
                            <p className="text-orange-600 font-medium">⚠️ AIs have different recommendations</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Notes:</label>
                  <p className="text-sm text-gray-600">{selectedBar.notes}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 text-center text-gray-500">
              <p>Click on a bar marker to see details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
