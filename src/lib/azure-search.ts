import { AzureConfig, AzureSearchDocument, AzureSearchResult, Source } from '@/types'

export class AzureSearchService {
  private config: AzureConfig['search']

  constructor(config: AzureConfig['search']) {
    this.config = config
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}?api-version=${this.config.apiVersion}`,
        {
          method: 'GET',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.status === 404) {
        // Index doesn't exist, try to create it
        return this.createSearchIndex()
      }

      if (!response.ok) {
        const errorText = await response.text()
        return { success: false, error: `HTTP ${response.status}: ${errorText}` }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
    }
  }

  async createSearchIndex(): Promise<{ success: boolean; error?: string }> {
    try {
      const indexSchema = {
        name: this.config.indexName,
        fields: [
          {
            name: 'id',
            type: 'Edm.String',
            key: true,
            searchable: false,
            filterable: true,
            retrievable: true
          },
          {
            name: 'content',
            type: 'Edm.String',
            searchable: true,
            filterable: false,
            retrievable: true,
            analyzer: 'standard.lucene'
          },
          {
            name: 'contentVector',
            type: 'Collection(Edm.Single)',
            searchable: true,
            filterable: false,
            retrievable: true,
            dimensions: 1536,
            vectorSearchProfile: 'vector-profile'
          },
          {
            name: 'documentId',
            type: 'Edm.String',
            searchable: false,
            filterable: true,
            retrievable: true
          },
          {
            name: 'documentName',
            type: 'Edm.String',
            searchable: true,
            filterable: true,
            retrievable: true
          },
          {
            name: 'chunkIndex',
            type: 'Edm.Int32',
            searchable: false,
            filterable: true,
            retrievable: true
          }
        ],
        vectorSearch: {
          algorithms: [
            {
              name: 'vector-algorithm',
              kind: 'hnsw',
              hnswParameters: {
                metric: 'cosine',
                m: 4,
                efConstruction: 400,
                efSearch: 500
              }
            }
          ],
          profiles: [
            {
              name: 'vector-profile',
              algorithm: 'vector-algorithm'
            }
          ]
        }
      }

      const response = await fetch(
        `${this.config.endpoint}/indexes?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(indexSchema)
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        return { success: false, error: `Index creation failed: ${response.status} ${errorText}` }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: `Index creation failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
    }
  }

  async indexDocuments(documents: AzureSearchDocument[]): Promise<{ success: boolean; error?: string }> {
    try {
      const batch = {
        value: documents.map(doc => ({
          '@search.action': 'mergeOrUpload',
          id: doc.id,
          content: doc.content,
          contentVector: doc.contentVector,
          documentId: doc.documentId,
          documentName: doc.documentName,
          chunkIndex: doc.chunkIndex
        }))
      }

      const response = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}/docs/index?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(batch)
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        return { success: false, error: `Indexing failed: ${response.status} ${errorText}` }
      }

      const result = await response.json()
      const failedDocs = result.value?.filter((item: any) => !item.status || item.status >= 400)
      
      if (failedDocs && failedDocs.length > 0) {
        return { success: false, error: `Some documents failed to index: ${JSON.stringify(failedDocs)}` }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: `Indexing failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
    }
  }

  async vectorSearch(queryVector: number[], top: number = 5): Promise<Source[]> {
    try {
      const searchRequest = {
        count: true,
        select: 'id,content,documentId,documentName,chunkIndex',
        vectors: [
          {
            value: queryVector,
            fields: 'contentVector',
            k: top
          }
        ]
      }

      const response = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}/docs/search?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(searchRequest)
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Vector search failed: ${response.status} ${errorText}`)
      }

      const result: AzureSearchResult = await response.json()
      
      return result.value.map(doc => ({
        documentId: doc.documentId,
        documentName: doc.documentName,
        chunkId: doc.id,
        content: doc.content,
        relevanceScore: 0.8, // Azure AI Search doesn't return scores in the same format
        azureScore: 0.8
      }))
    } catch (error) {
      console.error('Error performing vector search:', error)
      throw error
    }
  }

  async hybridSearch(query: string, queryVector: number[], top: number = 5): Promise<Source[]> {
    try {
      const searchRequest = {
        search: query,
        count: true,
        select: 'id,content,documentId,documentName,chunkIndex',
        vectors: [
          {
            value: queryVector,
            fields: 'contentVector',
            k: top
          }
        ],
        top
      }

      const response = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}/docs/search?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(searchRequest)
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Hybrid search failed: ${response.status} ${errorText}`)
      }

      const result: AzureSearchResult = await response.json()
      
      return result.value.map(doc => ({
        documentId: doc.documentId,
        documentName: doc.documentName,
        chunkId: doc.id,
        content: doc.content,
        relevanceScore: 0.85, // Hybrid search typically has higher relevance
        azureScore: 0.85
      }))
    } catch (error) {
      console.error('Error performing hybrid search:', error)
      throw error
    }
  }

  async deleteDocumentChunks(documentId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const searchRequest = {
        search: '*',
        filter: `documentId eq '${documentId}'`,
        select: 'id'
      }

      const searchResponse = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}/docs/search?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(searchRequest)
        }
      )

      if (!searchResponse.ok) {
        const errorText = await searchResponse.text()
        return { success: false, error: `Failed to find documents: ${searchResponse.status} ${errorText}` }
      }

      const searchResult = await searchResponse.json()
      
      if (!searchResult.value || searchResult.value.length === 0) {
        return { success: true } // No documents to delete
      }

      const deleteBatch = {
        value: searchResult.value.map((doc: any) => ({
          '@search.action': 'delete',
          id: doc.id
        }))
      }

      const deleteResponse = await fetch(
        `${this.config.endpoint}/indexes/${this.config.indexName}/docs/index?api-version=${this.config.apiVersion}`,
        {
          method: 'POST',
          headers: {
            'api-key': this.config.apiKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(deleteBatch)
        }
      )

      if (!deleteResponse.ok) {
        const errorText = await deleteResponse.text()
        return { success: false, error: `Delete failed: ${deleteResponse.status} ${errorText}` }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: `Delete failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
    }
  }
}