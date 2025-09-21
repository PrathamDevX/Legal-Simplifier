import React from 'react'
import { AlertTriangle, Search } from 'lucide-react'

function highlightText(text, searchTerm) {
  if (!searchTerm) return text
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i} className="bg-yellow-200 text-black rounded">{part}</mark> : part
  )
}

function RiskyClausesTab({ data, searchTerm }) {
  const riskyClauses = data?.riskyClauses || []

  const filteredClauses = riskyClauses.filter(clause => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      clause.clause?.toLowerCase().includes(searchLower) ||
      clause.explanation?.toLowerCase().includes(searchLower)
    )
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <AlertTriangle className="h-6 w-6 text-red-600" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Potentially Risky Clauses
        </h3>
        {riskyClauses.length > 0 && (
          <span className="bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 px-2 py-1 rounded-full text-sm font-medium">
            {riskyClauses.length} found
          </span>
        )}
      </div>

      {filteredClauses.length > 0 ? (
        <div className="space-y-4">
          {filteredClauses.map((clause, index) => (
            <div
              key={index}
              className="border border-red-200 dark:border-red-800 rounded-lg p-4 bg-red-50 dark:bg-red-900/10"
            >
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <div>
                    <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                      Original Clause:
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-3 rounded border text-sm">
                      "{highlightText(clause.clause, searchTerm)}"
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">
                      ⚠️ Why This Might Be Risky:
                    </h4>
                    <p className="text-gray-700 dark:text-gray-300">
                      {highlightText(clause.explanation, searchTerm)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : riskyClauses.length === 0 ? (
        <div className="text-center py-8">
          <AlertTriangle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Risky Clauses Identified
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            The AI didn't identify any particularly risky or unusual clauses in this document.
          </p>
        </div>
      ) : (
        <div className="text-center py-8">
          <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Results Found
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            No risky clauses match your search term "{searchTerm}".
          </p>
        </div>
      )}
    </div>
  )
}

export default RiskyClausesTab
