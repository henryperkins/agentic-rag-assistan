export interface Document {
  id: string
  name: string
  size: number
  uploadedAt: string
  type: string
  chunks: DocumentChunk[]
  processed: boolean
}

export interface DocumentChunk {
  id: string
  content: string
  documentId: string
  chunkIndex: number
  embedding?: number[]
}

export interface QueryResponse {
  id: string
  query: string
  response: string
  sources: Source[]
  timestamp: string
  processing: boolean
}

export interface Source {
  documentId: string
  documentName: string
  chunkId: string
  content: string
  relevanceScore: number
}

export interface ChatMessage {
  id: string
  type: 'user' | 'assistant'
  content: string
  timestamp: string
  sources?: Source[]
}