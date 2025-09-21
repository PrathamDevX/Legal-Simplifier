import React from 'react'
import { FileText } from 'lucide-react'

function highlightText(text, searchTerm) {
  if (!searchTerm) return text
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i} className="bg-yellow-200 text-black rounded">{part}</mark> : part
  )
}

function PurposeTab({ data, searchTerm }) {
  const purpose = data?.purpose || data?.raw_response || 'No purpose information available.'

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 mb-4">
        <FileText className="h-6 w-6 text-primary-600" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Document Purpose
        </h3>
      </div>
      
      <div className="prose dark:prose-invert max-w-none">
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {highlightText(purpose, searchTerm)}
        </p>
      </div>
    </div>
  )
}

export default PurposeTab
