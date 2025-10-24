import { GitHubRepo, Document, DocumentChunk } from '@/types'

interface GitHubFile {
  name: string
  path: string
  type: string
  content?: string
  sha: string
  size: number
}

export class GitHubService {
  private async fetchWithAuth(url: string, token?: string): Promise<Response> {
    const headers: HeadersInit = {
      'Accept': 'application/vnd.github.v3+json',
    }
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    
    const response = await fetch(url, { headers })
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.statusText}`)
    }
    
    return response
  }

  private async getRepoContents(
    owner: string,
    repo: string,
    path: string = '',
    branch: string = 'main',
    token?: string
  ): Promise<GitHubFile[]> {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}${branch !== 'main' ? `?ref=${branch}` : ''}`
    const response = await this.fetchWithAuth(url, token)
    return response.json()
  }

  private async getFileContent(
    owner: string,
    repo: string,
    path: string,
    branch: string = 'main',
    token?: string
  ): Promise<string> {
    const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}${branch !== 'main' ? `?ref=${branch}` : ''}`
    const response = await this.fetchWithAuth(url, token)
    const data = await response.json()
    
    if (data.content) {
      return atob(data.content.replace(/\n/g, ''))
    }
    
    throw new Error('No content found in file')
  }

  private async getAllFiles(
    owner: string,
    repo: string,
    path: string = '',
    branch: string = 'main',
    token?: string,
    files: GitHubFile[] = []
  ): Promise<GitHubFile[]> {
    const contents = await this.getRepoContents(owner, repo, path, branch, token)
    
    for (const item of contents) {
      if (item.type === 'file' && this.isTextFile(item.name)) {
        files.push(item)
      } else if (item.type === 'dir') {
        await this.getAllFiles(owner, repo, item.path, branch, token, files)
      }
    }
    
    return files
  }

  private isTextFile(filename: string): boolean {
    const textExtensions = [
      '.md', '.txt', '.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', 
      '.h', '.css', '.html', '.json', '.xml', '.yaml', '.yml', '.sh', '.bash',
      '.go', '.rs', '.rb', '.php', '.swift', '.kt', '.scala', '.r', '.sql',
      '.dockerfile', '.env', '.gitignore', '.toml', '.ini', '.cfg', '.conf'
    ]
    
    return textExtensions.some(ext => filename.toLowerCase().endsWith(ext)) || 
           !filename.includes('.')
  }

  private chunkContent(content: string, maxChunkSize: number = 1000): string[] {
    const chunks: string[] = []
    const lines = content.split('\n')
    let currentChunk = ''
    
    for (const line of lines) {
      if ((currentChunk + line).length > maxChunkSize && currentChunk) {
        chunks.push(currentChunk.trim())
        currentChunk = line + '\n'
      } else {
        currentChunk += line + '\n'
      }
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim())
    }
    
    return chunks.length > 0 ? chunks : [content]
  }

  async ingestRepo(config: GitHubRepo): Promise<Document[]> {
    const { owner, repo, branch = 'main', path = '', token } = config
    
    try {
      const files = await this.getAllFiles(owner, repo, path, branch, token)
      const documents: Document[] = []
      
      for (const file of files) {
        try {
          const content = await this.getFileContent(owner, repo, file.path, branch, token)
          const chunkTexts = this.chunkContent(content)
          
          const chunks: DocumentChunk[] = chunkTexts.map((text, index) => ({
            id: `${file.sha}-chunk-${index}`,
            content: text,
            documentId: file.sha,
            chunkIndex: index,
          }))
          
          documents.push({
            id: file.sha,
            name: file.path,
            size: file.size,
            uploadedAt: new Date().toISOString(),
            type: 'text/plain',
            chunks,
            processed: true,
            source: 'github',
            sourceUrl: `https://github.com/${owner}/${repo}/blob/${branch}/${file.path}`,
            sourceMetadata: {
              owner,
              repo,
              branch,
              path: file.path,
            },
          })
        } catch (error) {
          console.error(`Failed to process file ${file.path}:`, error)
        }
      }
      
      return documents
    } catch (error) {
      throw new Error(`Failed to ingest GitHub repo: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  async validateConfig(config: GitHubRepo): Promise<{ valid: boolean; error?: string }> {
    try {
      await this.getRepoContents(config.owner, config.repo, '', config.branch || 'main', config.token)
      return { valid: true }
    } catch (error) {
      return { 
        valid: false, 
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }
}

export const githubService = new GitHubService()
