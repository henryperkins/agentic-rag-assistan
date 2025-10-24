import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SuggestedQuestion } from '@/lib/agents/query-expansion'
import { Sparkle, Question, Lightbulb, TreeStructure, ArrowsOutSimple } from '@phosphor-icons/react'

interface SuggestedQuestionsProps {
  questions: SuggestedQuestion[]
  onQuestionSelect: (question: string) => void
  loading?: boolean
}

export function SuggestedQuestions({ questions, onQuestionSelect, loading = false }: SuggestedQuestionsProps) {
  if (questions.length === 0) {
    return null
  }

  const getCategoryIcon = (category: SuggestedQuestion['category']) => {
    switch (category) {
      case 'clarification':
        return <Question size={14} weight="duotone" />
      case 'related':
        return <TreeStructure size={14} weight="duotone" />
      case 'deeper':
        return <Lightbulb size={14} weight="duotone" />
      case 'broader':
        return <ArrowsOutSimple size={14} weight="duotone" />
    }
  }

  const getCategoryColor = (category: SuggestedQuestion['category']) => {
    switch (category) {
      case 'clarification':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'related':
        return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'deeper':
        return 'bg-green-100 text-green-700 border-green-200'
      case 'broader':
        return 'bg-orange-100 text-orange-700 border-orange-200'
    }
  }

  const sortedQuestions = [...questions].sort((a, b) => b.relevanceScore - a.relevanceScore)

  return (
    <Card className="bg-secondary/30 border-primary/10">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkle size={18} className="text-primary" weight="duotone" />
          Related Questions You Might Ask
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {sortedQuestions.map((sq, index) => (
          <Button
            key={index}
            variant="outline"
            className="w-full justify-start text-left h-auto py-3 px-4 hover:bg-primary/5 transition-colors"
            onClick={() => onQuestionSelect(sq.question)}
            disabled={loading}
          >
            <div className="flex items-start gap-3 w-full">
              <div className="flex-shrink-0 mt-0.5">
                <Badge 
                  variant="outline" 
                  className={`${getCategoryColor(sq.category)} text-xs flex items-center gap-1`}
                >
                  {getCategoryIcon(sq.category)}
                  {sq.category}
                </Badge>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  {sq.question}
                </p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {sq.reasoning}
                </p>
              </div>
              {sq.relevanceScore > 0.8 && (
                <Badge variant="secondary" className="text-xs flex-shrink-0">
                  {Math.round(sq.relevanceScore * 100)}%
                </Badge>
              )}
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}
