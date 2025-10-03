import React, { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CloudArrowUp, CloudCheck, CloudX, Eye, EyeSlash, TestTube } from '@phosphor-icons/react'
import { AzureConfig, AzureConnectionStatus } from '@/types'
import { azureServiceManager } from '@/lib/azure-service-manager'
import { cn } from '@/lib/utils'

export function AzureConfiguration() {
  const [config, setConfig] = useKV<AzureConfig | null>('azure-config', null)
  const [status, setStatus] = useKV<AzureConnectionStatus | null>('azure-status', null)
  const [formData, setFormData] = useState<AzureConfig>({
    openai: {
      endpoint: '',
      apiKey: '',
      deploymentName: '',
      embeddingDeploymentName: '',
      apiVersion: '2024-08-01-preview'
    },
    search: {
      endpoint: '',
      apiKey: '',
      indexName: 'documents',
      apiVersion: '2024-05-01-preview'
    }
  })
  const [testing, setTesting] = useState(false)
  const [showKeys, setShowKeys] = useState({ openai: false, search: false })

  useEffect(() => {
    if (config) {
      setFormData(config)
    }
  }, [config])

  const handleInputChange = (service: 'openai' | 'search', field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [service]: {
        ...prev[service],
        [field]: value
      }
    }))
  }

  const testConnection = async () => {
    setTesting(true)
    try {
      const newStatus = await azureServiceManager.initialize(formData)
      setStatus(newStatus)
    } catch (error) {
      setStatus({
        openai: 'error',
        search: 'error',
        lastTested: new Date().toISOString(),
        errors: {
          openai: error instanceof Error ? error.message : 'Unknown error',
          search: error instanceof Error ? error.message : 'Unknown error'
        }
      })
    } finally {
      setTesting(false)
    }
  }

  const saveConfiguration = async () => {
    await testConnection()
    setConfig(formData)
  }

  const getStatusIcon = (serviceStatus: string) => {
    switch (serviceStatus) {
      case 'connected':
        return <CloudCheck className="text-green-500" size={16} />
      case 'error':
        return <CloudX className="text-red-500" size={16} />
      case 'testing':
        return <TestTube className="text-blue-500 animate-pulse" size={16} />
      default:
        return <CloudArrowUp className="text-muted-foreground" size={16} />
    }
  }

  const getStatusBadge = (serviceStatus: string) => {
    const variants = {
      connected: 'default',
      error: 'destructive',
      testing: 'secondary',
      disconnected: 'outline'
    } as const

    return (
      <Badge variant={variants[serviceStatus as keyof typeof variants] || 'outline'}>
        {serviceStatus}
      </Badge>
    )
  }

  const isFormValid = () => {
    return (
      formData.openai.endpoint &&
      formData.openai.apiKey &&
      formData.openai.deploymentName &&
      formData.openai.embeddingDeploymentName &&
      formData.search.endpoint &&
      formData.search.apiKey
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CloudArrowUp size={20} />
            Azure Services Configuration
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Connect your Azure OpenAI and Azure AI Search services for enhanced AI capabilities
          </p>
        </CardHeader>
        <CardContent>
          {status && (
            <div className="mb-6 p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Connection Status</h4>
                <p className="text-xs text-muted-foreground">
                  Last tested: {new Date(status.lastTested!).toLocaleString()}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.openai)}
                  <span className="text-sm">Azure OpenAI</span>
                  {getStatusBadge(status.openai)}
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(status.search)}
                  <span className="text-sm">Azure AI Search</span>
                  {getStatusBadge(status.search)}
                </div>
              </div>
              {status.errors && (
                <div className="mt-3 space-y-2">
                  {status.errors.openai && (
                    <Alert variant="destructive">
                      <AlertDescription>
                        <strong>Azure OpenAI:</strong> {status.errors.openai}
                      </AlertDescription>
                    </Alert>
                  )}
                  {status.errors.search && (
                    <Alert variant="destructive">
                      <AlertDescription>
                        <strong>Azure AI Search:</strong> {status.errors.search}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </div>
          )}

          <Tabs defaultValue="openai" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="openai">Azure OpenAI</TabsTrigger>
              <TabsTrigger value="search">Azure AI Search</TabsTrigger>
            </TabsList>

            <TabsContent value="openai" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="openai-endpoint">Endpoint URL</Label>
                  <Input
                    id="openai-endpoint"
                    placeholder="https://your-resource.openai.azure.com"
                    value={formData.openai.endpoint}
                    onChange={(e) => handleInputChange('openai', 'endpoint', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openai-deployment">Chat Deployment Name</Label>
                  <Input
                    id="openai-deployment"
                    placeholder="gpt-4"
                    value={formData.openai.deploymentName}
                    onChange={(e) => handleInputChange('openai', 'deploymentName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openai-embedding-deployment">Embedding Deployment Name</Label>
                  <Input
                    id="openai-embedding-deployment"
                    placeholder="text-embedding-ada-002"
                    value={formData.openai.embeddingDeploymentName}
                    onChange={(e) => handleInputChange('openai', 'embeddingDeploymentName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openai-version">API Version</Label>
                  <Input
                    id="openai-version"
                    value={formData.openai.apiVersion}
                    onChange={(e) => handleInputChange('openai', 'apiVersion', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="openai-key">API Key</Label>
                <div className="flex gap-2">
                  <Input
                    id="openai-key"
                    type={showKeys.openai ? 'text' : 'password'}
                    placeholder="Your Azure OpenAI API key"
                    value={formData.openai.apiKey}
                    onChange={(e) => handleInputChange('openai', 'apiKey', e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setShowKeys(prev => ({ ...prev, openai: !prev.openai }))}
                  >
                    {showKeys.openai ? <EyeSlash size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="search" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search-endpoint">Service URL</Label>
                  <Input
                    id="search-endpoint"
                    placeholder="https://your-service.search.windows.net"
                    value={formData.search.endpoint}
                    onChange={(e) => handleInputChange('search', 'endpoint', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="search-index">Index Name</Label>
                  <Input
                    id="search-index"
                    placeholder="documents"
                    value={formData.search.indexName}
                    onChange={(e) => handleInputChange('search', 'indexName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="search-version">API Version</Label>
                  <Input
                    id="search-version"
                    value={formData.search.apiVersion}
                    onChange={(e) => handleInputChange('search', 'apiVersion', e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="search-key">Admin API Key</Label>
                <div className="flex gap-2">
                  <Input
                    id="search-key"
                    type={showKeys.search ? 'text' : 'password'}
                    placeholder="Your Azure AI Search admin key"
                    value={formData.search.apiKey}
                    onChange={(e) => handleInputChange('search', 'apiKey', e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setShowKeys(prev => ({ ...prev, search: !prev.search }))}
                  >
                    {showKeys.search ? <EyeSlash size={16} /> : <Eye size={16} />}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={testConnection}
              disabled={!isFormValid() || testing}
              variant="outline"
              className="flex-1"
            >
              {testing ? (
                <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
              ) : (
                <TestTube className="mr-2" size={16} />
              )}
              Test Connection
            </Button>
            <Button
              onClick={saveConfiguration}
              disabled={!isFormValid() || testing}
              className="flex-1"
            >
              <CloudCheck className="mr-2" size={16} />
              Save Configuration
            </Button>
          </div>

          <Alert className="mt-4">
            <AlertDescription className="text-sm">
              Your API keys are stored securely in your browser and never sent to external servers except for Azure API calls.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}