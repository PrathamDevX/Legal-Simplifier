import React, { useState } from 'react'
import { MessageCircle, Send, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { askQuestion } from '../services/api'

function QASection({ documentText }) {
  const [question, setQuestion] = useState('')
  const [answers, setAnswers] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!question.trim()) {
      toast.error('Please enter a question')
      return
    }

    if (!documentText.trim()) {
      toast.error('No document text available for questions')
      return
    }

    setIsLoading(true)
    
    try {
      const response = await askQuestion(question, documentText)
      
      const newAnswer = {
        id: Date.now(),
        question: question,
        answer: response.answer,
        timestamp: new Date().toLocaleTimeString()
      }
      
      setAnswers(prev => [newAnswer, ...prev])
      setQuestion('')
      toast.success('Question answered!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center space-x-2 mb-6">
        <MessageCircle className="h-6 w-6 text-primary-600" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Ask Questions About This Document
        </h3>
      </div>

      {/* Question Form */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex space-x-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about the document..."
            className="input-field flex-1"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !question.trim()}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Ask</span>
          </button>
        </div>
      </form>

      {/* Answers */}
      {answers.length > 0 ? (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 dark:text-white">
            Previous Questions & Answers:
          </h4>
          {answers.map((qa) => (
            <div
              key={qa.id}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50"
            >
              <div className="mb-3">
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium text-gray-900 dark:text-white">
                    Question:
                  </h5>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {qa.timestamp}
                  </span>
                </div>
                <p className="text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 p-3 rounded border text-sm">
                  {qa.question}
                </p>
              </div>
              
              <div>
                <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                  Answer:
                </h5>
                <p className="text-gray-700 dark:text-gray-300 bg-primary-50 dark:bg-primary-900/20 p-3 rounded border border-primary-200 dark:border-primary-800 text-sm">
                  {qa.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Questions Yet
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            Ask a question about the document to get started!
          </p>
        </div>
      )}
    </div>
  )
}

export default QASection
