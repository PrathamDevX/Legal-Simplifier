import React from 'react'
import { Users, User, UserCheck } from 'lucide-react'

function highlightText(text, searchTerm) {
  if (!searchTerm) return text
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? <mark key={i} className="bg-yellow-200 text-black rounded">{part}</mark> : part
  )
}

function ResponsibilitiesTab({ data, searchTerm }) {
  const responsibilities = data?.responsibilities || {}

  const partyA = responsibilities.partyA || []
  const partyB = responsibilities.partyB || []

  // Filter by search term if provided
  const filteredPartyA = searchTerm
    ? partyA.filter(r => r.toLowerCase().includes(searchTerm.toLowerCase()))
    : partyA
  const filteredPartyB = searchTerm
    ? partyB.filter(r => r.toLowerCase().includes(searchTerm.toLowerCase()))
    : partyB

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 mb-4">
        <Users className="h-6 w-6 text-primary-600" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Key Responsibilities
        </h3>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Party A */}
        <div className="card p-4">
          <div className="flex items-center space-x-2 mb-3">
            <User className="h-5 w-5 text-blue-600" />
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Party A
            </h4>
          </div>
          
          {filteredPartyA.length > 0 ? (
            <ul className="space-y-2">
              {filteredPartyA.map((responsibility, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span className="text-gray-700 dark:text-gray-300">
                    {highlightText(responsibility, searchTerm)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 italic">
              No specific responsibilities identified for Party A
            </p>
          )}
        </div>

        {/* Party B */}
        <div className="card p-4">
          <div className="flex items-center space-x-2 mb-3">
            <UserCheck className="h-5 w-5 text-green-600" />
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Party B
            </h4>
          </div>
          
          {filteredPartyB.length > 0 ? (
            <ul className="space-y-2">
              {filteredPartyB.map((responsibility, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span className="text-gray-700 dark:text-gray-300">
                    {highlightText(responsibility, searchTerm)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 italic">
              No specific responsibilities identified for Party B
            </p>
          )}
        </div>
      </div>

      {filteredPartyA.length === 0 && filteredPartyB.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">
            No specific party responsibilities were identified in this document.
          </p>
        </div>
      )}
    </div>
  )
}

export default ResponsibilitiesTab
