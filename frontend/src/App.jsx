import React, { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import Header from './components/Header'
import UploadForm from './components/UploadForm'
import DisclaimerModal from './components/DisclaimerModal'
import ResultsDashboard from './components/ResultsDashboard'
import QASection from './components/QASection'
import { useTheme } from './hooks/useTheme'

function App() {
  const [documentText, setDocumentText] = useState('')
  const [simplifiedData, setSimplifiedData] = useState(null)
  const [showDisclaimer, setShowDisclaimer] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const { isDarkMode, toggleTheme } = useTheme()

  const handleDocumentProcessed = (data) => {
    setSimplifiedData(data)
    setShowDisclaimer(true)
    // Store the original document text for Q&A
    if (data.originalText) {
      setDocumentText(data.originalText)
    }
  }

  const handleDisclaimerAccepted = () => {
    setShowDisclaimer(false)
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''} bg-gray-50 dark:bg-gray-900`}>
      <Toaster position="top-right" />
      
      <Header onToggleTheme={toggleTheme} isDarkMode={isDarkMode} />
      
      <main className="container mx-auto px-4 py-8">
        {!simplifiedData ? (
          <UploadForm 
            onDocumentProcessed={handleDocumentProcessed}
            isProcessing={isProcessing}
            setIsProcessing={setIsProcessing}
          />
        ) : (
          <div className="space-y-8">
            <ResultsDashboard data={simplifiedData} />
            <QASection documentText={documentText} />
          </div>
        )}
      </main>

      <DisclaimerModal 
        isOpen={showDisclaimer}
        onClose={handleDisclaimerAccepted}
      />
    </div>
  )
}

export default App
