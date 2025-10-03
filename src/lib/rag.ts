import { Document, DocumentChunk, Source } from '@/types'

export function chunkDocument(content: string, documentId: string, maxChunkSize: number = 1000): DocumentChunk[] {
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const chunks: DocumentChunk[] = []
  let currentChunk = ''
  let chunkIndex = 0

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim()
    if (currentChunk.length + trimmedSentence.length > maxChunkSize && currentChunk.length > 0) {
      chunks.push({
        id: `${documentId}-chunk-${chunkIndex}`,
        content: currentChunk.trim(),
        documentId,
        chunkIndex
      })
      currentChunk = trimmedSentence
      chunkIndex++
    } else {
      currentChunk += (currentChunk ? '. ' : '') + trimmedSentence
    }
  }

  if (currentChunk.trim()) {
    chunks.push({
      id: `${documentId}-chunk-${chunkIndex}`,
      content: currentChunk.trim(),
      documentId,
      chunkIndex
    })
  }

  return chunks
}

export function calculateSimilarity(query: string, chunk: DocumentChunk): number {
  const queryWords = query.toLowerCase().split(/\s+/)
  const chunkWords = chunk.content.toLowerCase().split(/\s+/)
  
  const querySet = new Set(queryWords)
  const chunkSet = new Set(chunkWords)
  
  const intersection = new Set([...querySet].filter(word => chunkSet.has(word)))
  const union = new Set([...querySet, ...chunkSet])
  
  return intersection.size / union.size
}

export function findRelevantChunks(query: string, documents: Document[], maxResults: number = 5): Source[] {
  const allChunks: Array<{ chunk: DocumentChunk; document: Document }> = []
  
  documents.forEach(doc => {
    if (doc.processed && doc.chunks) {
      doc.chunks.forEach(chunk => {
        allChunks.push({ chunk, document: doc })
      })
    }
  })

  const scoredChunks = allChunks
    .map(({ chunk, document }) => ({
      documentId: document.id,
      documentName: document.name,
      chunkId: chunk.id,
      content: chunk.content,
      relevanceScore: calculateSimilarity(query, chunk)
    }))
    .filter(source => source.relevanceScore > 0.1)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, maxResults)

  return scoredChunks
}

export async function generateResponse(query: string, sources: Source[]): Promise<string> {
  if (sources.length === 0) {
    return "I don't have enough relevant information in the knowledge base to answer your question. Please try uploading more documents or rephrasing your query."
  }

  const context = sources
    .map((source, index) => `[${index + 1}] ${source.content}`)
    .join('\n\n')

  const prompt = (window as any).spark.llmPrompt`You are a helpful research assistant. Answer the user's question based on the provided context from documents. Be accurate and cite your sources using the numbers in brackets.

Context from documents:
${context}

User question: ${query}

Please provide a comprehensive answer based on the context above. If the context doesn't fully answer the question, acknowledge what information is missing. Always cite your sources using the numbers in brackets (e.g., [1], [2]).`

  try {
    const response = await (window as any).spark.llm(prompt)
    return response
  } catch (error) {
    return "I apologize, but I'm having trouble processing your request right now. Please try again in a moment."
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}