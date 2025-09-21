import React, { useState } from 'react'
import { Upload, FileText, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { simplifyDocument } from '../services/api'

function UploadForm({ onDocumentProcessed, isProcessing, setIsProcessing }) {
  const [text, setText] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const handleFileSelect = (file) => {
    if (file && (file.type === 'application/pdf' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')) {
      setSelectedFile(file)
      setText('') // Clear text when file is selected
    } else {
      toast.error('Please select a PDF or DOCX file')
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!text.trim() && !selectedFile) {
      toast.error('Please provide text or upload a file')
      return
    }

    setIsProcessing(true)
    
    try {
      const formData = new FormData()
      
      if (text.trim()) {
        formData.append('text', text)
      }
      
      if (selectedFile) {
        formData.append('file', selectedFile)
      }

      const result = await simplifyDocument(formData)
      onDocumentProcessed(result)
      toast.success('Document simplified successfully!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReset = () => {
    setText('')
    setSelectedFile(null)
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Simplify Your Legal Document
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Upload a PDF or DOCX file, or paste your legal text to get a simplified explanation
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Upload Section */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Upload Document
          </h3>
          
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
              dragActive
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-300 mb-2">
              Drag and drop your file here, or click to browse
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Supports PDF and DOCX files
            </p>
            
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => handleFileSelect(e.target.files[0])}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="mt-4 inline-block btn-primary cursor-pointer"
            >
              Choose File
            </label>
          </div>

          {selectedFile && (
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-green-600" />
                <span className="text-green-800 dark:text-green-200 font-medium">
                  {selectedFile.name}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Text Input Section */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Or Paste Text
          </h3>
          
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (e.target.value) setSelectedFile(null) // Clear file when text is entered
            }}
            placeholder="Paste your legal document text here..."
            className="textarea-field h-64"
            disabled={isProcessing}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary"
            disabled={isProcessing}
          >
            Reset
          </button>
          
          <button
            type="submit"
            disabled={isProcessing || (!text.trim() && !selectedFile)}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>Simplify Document</span>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default UploadForm
