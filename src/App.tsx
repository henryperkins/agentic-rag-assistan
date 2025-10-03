import React, { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DocumentUpload } from '@/components/DocumentUpload'
import { DocumentList } from '@/components/DocumentList'
import { QueryInterface } from '@/components/QueryInterface'
import { Document } from '@/types'
import { Brain, FileText, ChatCircle } from '@phosphor-icons/react'

function App() {
  const [documents, setDocuments] = useKV<Document[]>('rag-documents', [])

  const handleDocumentUploaded = (newDocument: Document) => {
    setDocuments((prev = []) => [...prev, newDocument])
  }

  const handleDeleteDocument = (documentId: string) => {
    setDocuments((prev = []) => prev.filter(doc => doc.id !== documentId))
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Brain size={32} className="text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Agentic RAG</h1>
              <p className="text-muted-foreground">Intelligent Knowledge Assistant</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="query" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-md">
            <TabsTrigger value="query" className="flex items-center gap-2">
              <ChatCircle size={16} />
              Query
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <FileText size={16} />
              Upload
            </TabsTrigger>
            <TabsTrigger value="knowledge" className="flex items-center gap-2">
              <Brain size={16} />
              Knowledge
            </TabsTrigger>
          </TabsList>

          <TabsContent value="query" className="space-y-6">
            <QueryInterface documents={documents || []} />
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <DocumentUpload onDocumentUploaded={handleDocumentUploaded} />
          </TabsContent>

          <TabsContent value="knowledge" className="space-y-6">
            <DocumentList 
              documents={documents || []} 
              onDeleteDocument={handleDeleteDocument}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App