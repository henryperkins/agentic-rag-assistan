import { AzureConfig } from '@/types'

export class AzureOpenAIService {
  private config: AzureConfig['openai']

  constructor(config: AzureConfig['openai']) {
    this.config = config
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/openai/models?api-version=${this.config.apiVersion}`,
        {
          method: 'GET',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        return { success: false, error: `HTTP ${response.status}: ${errorText}` }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/openai/deployments/${this.config.embeddingDeploymentName}/embeddings?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            input: text,
            encoding_format: 'float'
          })
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Embedding generation failed: ${response.status} ${errorText}`)
      }

      const data = await response.json()
      return data.data[0].embedding
    } catch (error) {
      console.error('Error generating embedding:', error)
      throw error
    }
  }

  async generateBatchEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/openai/deployments/${this.config.embeddingDeploymentName}/embeddings?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            input: texts,
            encoding_format: 'float'
          })
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Batch embedding generation failed: ${response.status} ${errorText}`)
      }

      const data = await response.json()
      return data.data.map((item: any) => item.embedding)
    } catch (error) {
      console.error('Error generating batch embeddings:', error)
      throw error
    }
  }

  async generateCompletion(
    messages: Array<{ role: string; content: string }> | string,
    options?: {
      maxTokens?: number
      temperature?: number
      topP?: number
      responseFormat?: 'text' | 'json_object'
    }
  ): Promise<string> {
    try {
      const messageArray = typeof messages === 'string'
        ? [{ role: 'user', content: messages }]
        : messages

      const requestBody: any = {
        messages: messageArray,
        max_tokens: options?.maxTokens ?? 2000,
        temperature: options?.temperature ?? 0.7,
        top_p: options?.topP ?? 0.95,
        frequency_penalty: 0,
        presence_penalty: 0
      }

      if (options?.responseFormat === 'json_object') {
        requestBody.response_format = { type: 'json_object' }
      }

      const response = await fetch(
        `${this.config.endpoint}/openai/deployments/${this.config.deploymentName}/chat/completions?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(requestBody)
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Completion generation failed: ${response.status} ${errorText}`)
      }

      const data = await response.json()
      return data.choices[0].message.content
    } catch (error) {
      console.error('Error generating completion:', error)
      throw error
    }
  }

  async generateRAGResponse(query: string, context: string): Promise<string> {
    const messages = [
      {
        role: 'system',
        content: `You are a helpful research assistant. Answer the user's question based on the provided context from documents. Be accurate and cite your sources using the numbers in brackets when applicable.

Context from documents:
${context}`
      },
      {
        role: 'user',
        content: query
      }
    ]

    return this.generateCompletion(messages)
  }
}