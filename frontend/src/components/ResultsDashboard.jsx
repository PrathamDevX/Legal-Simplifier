import React, { useState } from 'react'
import { FileText, Users, AlertTriangle, List, Download, Search } from 'lucide-react'
import PurposeTab from './tabs/PurposeTab'
import ResponsibilitiesTab from './tabs/ResponsibilitiesTab'
import RiskyClausesTab from './tabs/RiskyClausesTab'
import FullSummaryTab from './tabs/FullSummaryTab'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

function ResultsDashboard({ data }) {
  const [activeTab, setActiveTab] = useState('purpose')
  const [searchTerm, setSearchTerm] = useState('')

  const tabs = [
    { id: 'purpose', label: 'Purpose', icon: FileText },
    { id: 'responsibilities', label: 'Responsibilities', icon: Users },
    { id: 'risky', label: 'Risky Clauses', icon: AlertTriangle },
    { id: 'summary', label: 'Full Summary', icon: List },
  ]

  // Helper to format summary as text for PDF export
  const formatSummaryForPDF = () => {
    let text = ''
    if (data.purpose) {
      text += `Purpose:\n${data.purpose}\n\n`
    }
    if (data.responsibilities) {
      text += 'Responsibilities:\n'
      if (data.responsibilities.partyA?.length) {
        text += '  Party A:\n'
        data.responsibilities.partyA.forEach((item) => {
          text += `    - ${item}\n`
        })
      }
      if (data.responsibilities.partyB?.length) {
        text += '  Party B:\n'
        data.responsibilities.partyB.forEach((item) => {
          text += `    - ${item}\n`
        })
      }
      text += '\n'
    }
    if (data.riskyClauses?.length) {
      text += 'Risky Clauses:\n'
      data.riskyClauses.forEach((rc) => {
        text += `  - Clause: ${rc.clause}\n    Explanation: ${rc.explanation}\n`
      })
      text += '\n'
    }
    if (data.fullSummary?.length) {
      text += 'Full Summary:\n'
      data.fullSummary.forEach((fs) => {
        text += `  - Clause: ${fs.clause}\n    Explanation: ${fs.explanation}\n`
      })
    }
    return text
  }

  const handleDownload = async () => {
    // Export as PDF using jsPDF
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    const summaryText = formatSummaryForPDF()
    const lines = doc.splitTextToSize(summaryText, 500)
    doc.text(lines, 40, 60)
    doc.save('legal_document_summary.pdf')
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'purpose':
        return <PurposeTab data={data} searchTerm={searchTerm} />
      case 'responsibilities':
        return <ResponsibilitiesTab data={data} searchTerm={searchTerm} />
      case 'risky':
        return <RiskyClausesTab data={data} searchTerm={searchTerm} />
      case 'summary':
        return <FullSummaryTab data={data} searchTerm={searchTerm} />
      default:
        return <PurposeTab data={data} searchTerm={searchTerm} />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Document Analysis Results
        </h2>
        <button
          onClick={handleDownload}
          className="btn-primary flex items-center space-x-2"
        >
          <Download className="h-4 w-4" />
          <span>Download Summary</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search in document..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="card p-6">
        {renderTabContent()}
      </div>
    </div>
  )
}

export default ResultsDashboard
