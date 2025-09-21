import React from 'react'
import { List, Search, FileText, MessageSquare } from 'lucide-react'

function highlightText(text, searchTerm) {
  if (!searchTerm) return text
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i} className="bg-yellow-200 text-black rounded">{part}</mark> : part
  )
}

function FullSummaryTab({ data, searchTerm }) {
  const fullSummary = data?.fullSummary || []

  const filteredSummary = fullSummary.filter(item => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      item.clause?.toLowerCase().includes(searchLower) ||
      item.explanation?.toLowerCase().includes(searchLower)
    )
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <List className="h-6 w-6 text-primary-600" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Full Document Summary
        </h3>
        {fullSummary.length > 0 && (
          <span className="bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-200 px-2 py-1 rounded-full text-sm font-medium">
            {fullSummary.length} clauses
          </span>
        )}
      </div>

      {filteredSummary.length > 0 ? (
        <div className="space-y-6">
          {filteredSummary.map((item, index) => (
            <div
              key={index}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50"
            >
              <div className="grid md:grid-cols-2 gap-4">
                {/* Original Clause */}
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <h4 className="font-semibold text-gray-700 dark:text-gray-300 text-sm">
                      Original Text:
                    </h4>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-3 rounded border text-sm text-gray-700 dark:text-gray-300">
                    {highlightText(item.clause, searchTerm)}
                  </div>
                </div>

                {/* Simplified Explanation */}
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <MessageSquare className="h-4 w-4 text-primary-500" />
                    <h4 className="font-semibold text-primary-700 dark:text-primary-300 text-sm">
                      Simplified Explanation:
                    </h4>
                  </div>
                  <div className="bg-primary-50 dark:bg-primary-900/20 p-3 rounded border border-primary-200 dark:border-primary-800 text-sm text-gray-700 dark:text-gray-300">
                    {highlightText(item.explanation, searchTerm)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : fullSummary.length === 0 ? (
        <div className="text-center py-8">
          <List className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Detailed Summary Available
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            The AI response didn't include a detailed clause-by-clause breakdown.
          </p>
        </div>
      ) : (
        <div className="text-center py-8">
          <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Results Found
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            No clauses match your search term "{searchTerm}".
          </p>
        </div>
      )}
    </div>
  )
}

export default FullSummaryTab
