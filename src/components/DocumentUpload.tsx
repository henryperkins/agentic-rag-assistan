import React, { useState, useCallback } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Upload, X } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { Document } from '@/types'
import { chunkDocument } from '@/lib/rag'

interface DocumentUploadProps {
  onDocumentUploaded: (document: Document) => void
}

export function DocumentUpload({ onDocumentUploaded }: DocumentUploadProps) {
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleFiles = useCallback(async (files: FileList) => {
    setUploading(true)
    
    for (const file of Array.from(files)) {
      if (file.type === 'text/plain' || file.type === 'application/pdf' || file.name.endsWith('.md')) {
        try {
          const content = await file.text()
          const documentId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          
          const chunks = chunkDocument(content, documentId)
          
          const document: Document = {
            id: documentId,
            name: file.name,
            size: file.size,
            uploadedAt: new Date().toISOString(),
            type: file.type || 'text/plain',
            chunks,
            processed: true
          }
          
          onDocumentUploaded(document)
        } catch (error) {
          console.error('Error processing file:', error)
        }
      }
    }
    
    setUploading(false)
  }, [onDocumentUploaded])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }, [handleFiles])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }, [handleFiles])

  return (
    <Card className={cn(
      "border-dashed border-2 transition-colors cursor-pointer",
      dragActive ? "border-accent bg-accent/5" : "border-border hover:border-accent/50"
    )}>
      <CardContent className="p-8">
        <div
          className="text-center"
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="mx-auto w-12 h-12 mb-4 text-muted-foreground">
            {uploading ? (
              <div className="animate-spin w-12 h-12 border-2 border-accent border-t-transparent rounded-full" />
            ) : (
              <Upload size={48} />
            )}
          </div>
          
          <h3 className="text-lg font-semibold mb-2">
            {uploading ? 'Processing documents...' : 'Upload Documents'}
          </h3>
          
          <p className="text-muted-foreground mb-4">
            Drag and drop files here, or click to select
          </p>
          
          <p className="text-sm text-muted-foreground mb-6">
            Supports: .txt, .md, .pdf files
          </p>
          
          <input
            type="file"
            multiple
            accept=".txt,.md,.pdf,text/plain,application/pdf"
            onChange={handleChange}
            className="hidden"
            id="file-upload"
            disabled={uploading}
          />
          
          <Button asChild disabled={uploading}>
            <label htmlFor="file-upload" className="cursor-pointer">
              <FileText className="mr-2" size={16} />
              Select Files
            </label>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}