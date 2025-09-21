import React from 'react'
import { AlertTriangle, X } from 'lucide-react'

function DisclaimerModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-6 w-6 text-yellow-500" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Important Disclaimer
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                ⚠️ This tool provides simplified explanations only. It is NOT legal advice.
              </p>
              <p className="text-yellow-700 dark:text-yellow-300">
                Consult a qualified lawyer for professional guidance on any legal matters.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                What this tool does:
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provides simplified explanations of legal documents</li>
                <li>Identifies potentially risky clauses</li>
                <li>Breaks down complex legal language into plain English</li>
                <li>Helps you understand the general structure and purpose of documents</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                What this tool does NOT do:
              </h3>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide legal advice or recommendations</li>
                <li>Guarantee accuracy of interpretations</li>
                <li>Replace professional legal consultation</li>
                <li>Account for your specific legal situation or jurisdiction</li>
              </ul>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-blue-800 dark:text-blue-200">
                <strong>Remember:</strong> Always consult with a qualified attorney before making any legal decisions or signing any documents.
              </p>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="btn-primary"
            >
              I Understand - Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DisclaimerModal
