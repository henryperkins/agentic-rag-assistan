import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { MagnifyingGlass, Brain, FileText, Link } from '@phosphor-icons/react'
import { Document, ChatMessage, Source } from '@/types'
import { findRelevantChunks, generateResponse } from '@/lib/rag'

interface QueryInterfaceProps {
  documents: Document[]
}

export function QueryInterface({ documents }: QueryInterfaceProps) {
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || loading) return

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      type: 'user',
      content: query,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setLoading(true)

    try {
      const sources = await findRelevantChunks(query, documents)
      const response = await generateResponse(query, sources)

      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        type: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
        sources: sources.length > 0 ? sources : undefined,
        azureUsed: sources.some(s => s.azureScore !== undefined)
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        type: 'assistant',
        content: "I apologize, but I encountered an error while processing your question. Please try again.",
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
      setQuery('')
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain size={20} />
            Ask Your Knowledge Base
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question about your documents..."
              disabled={loading || documents.length === 0}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={loading || !query.trim() || documents.length === 0}
            >
              {loading ? (
                <div className="animate-spin w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full" />
              ) : (
                <MagnifyingGlass size={16} />
              )}
            </Button>
          </form>
          
          {documents.length === 0 && (
            <p className="text-sm text-muted-foreground mt-3">
              Upload documents first to start asking questions
            </p>
          )}
        </CardContent>
      </Card>

      {messages.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Conversation</h3>
          
          {messages.map((message) => (
            <Card key={message.id} className={message.type === 'user' ? 'ml-8' : 'mr-8'}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <Badge variant={message.type === 'user' ? 'default' : 'secondary'}>
                    {message.type === 'user' ? 'You' : 'Assistant'}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatTime(message.timestamp)}
                  </span>
                </div>
                
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap leading-relaxed">
                    {message.content}
                  </p>
                </div>

                {message.sources && message.sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <Accordion type="single" collapsible>
                      <AccordionItem value="sources" className="border-none">
                        <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline py-2">
                          <div className="flex items-center gap-2">
                            <Link size={14} />
                            Sources ({message.sources.length})
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 mt-2">
                            {message.sources.map((source, index) => (
                              <div key={source.chunkId} className="p-3 bg-muted rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">
                                      [{index + 1}]
                                    </Badge>
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                      <FileText size={12} />
                                      {source.documentName}
                                    </div>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {Math.round(source.relevanceScore * 100)}% match
                                  </Badge>
                                </div>
                                <p className="text-sm font-mono leading-relaxed">
                                  {source.content}
                                </p>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}