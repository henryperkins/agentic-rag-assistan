# Azure-Enhanced Agentic RAG Knowledge Assistant

A production-ready agentic RAG system leveraging Azure OpenAI and Azure AI Search with intelligent query routing, planning, and iterative refinement capabilities for enterprise-grade knowledge retrieval.

**Experience Qualities**:
1. **Professional** - Clean, enterprise-ready interface that instills confidence in business users
2. **Intelligent** - Advanced AI agent orchestration that adapts to query complexity without exposing technical details
3. **Responsive** - Real-time feedback showing agent reasoning and decision-making process

**Complexity Level**: Complex Application (advanced agentic functionality with multi-step workflows)
The application implements production-ready agentic RAG patterns including query classification, routing agents, query planning, hybrid retrieval strategies, and generator-critic validation for hallucination reduction.

## Essential Features

### Query Classification Agent
- **Functionality**: Automatically analyze incoming queries to determine complexity and optimal handling strategy
- **Purpose**: Route queries to appropriate processing pipelines based on difficulty (simple fact retrieval vs. complex reasoning)
- **Trigger**: User submits query
- **Progression**: Query input → LLM classification (simple/moderate/complex) → Strategy selection → Pipeline routing
- **Success criteria**: 95%+ accuracy in classifying query complexity; appropriate strategy selected

### Query Planning Agent
- **Functionality**: Decompose complex queries into manageable sub-queries for specialized handling
- **Purpose**: Break down multi-faceted questions into focused retrieval tasks for better accuracy
- **Trigger**: Complex query classification
- **Progression**: Complex query → Sub-query generation → Parallel retrieval → Context aggregation → Unified response
- **Success criteria**: Complex queries answered with information from multiple document sections

### Query Expansion Agent
- **Functionality**: Analyze query context and document content to suggest related questions users might want to explore, with intelligent caching for performance
- **Purpose**: Help users discover relevant information and explore the knowledge base more effectively
- **Trigger**: After response generation (in agentic mode)
- **Progression**: Response generated → Check cache → Analyze sources and documents → Generate 4 related questions (clarification/related/deeper/broader) → Cache results → Display as interactive suggestions
- **Success criteria**: Relevant suggestions that encourage knowledge exploration; 80%+ user engagement; 90%+ cache hit rate for repeat queries

### Embedding Refresh Management
- **Functionality**: Metadata-driven incremental and full refresh strategies for document embeddings with version control
- **Purpose**: Maintain embedding accuracy while minimizing recomputation overhead through intelligent change detection
- **Trigger**: Manual refresh or scheduled intervals based on document volatility
- **Progression**: Document analysis → Checksum comparison → Refresh decision (incremental/full) → Update embeddings → Version namespace update → Metadata persistence
- **Success criteria**: <30s refresh time for changed documents; 95%+ accuracy in change detection; support for versioned rollbacks

### Cache Invalidation System
- **Functionality**: Multi-strategy cache invalidation using TTL, event-driven triggers, prefix-based clearing, and semantic drift detection
- **Purpose**: Maintain cache accuracy while maximizing hit rates through intelligent invalidation strategies
- **Trigger**: Document changes, TTL expiration, version updates, or semantic drift
- **Progression**: Change event → Strategy selection (TTL/prefix/semantic) → Cache invalidation → Metrics update → User notification
- **Success criteria**: >80% cache hit rate; <5% stale cache entries; automatic invalidation on document changes

### Scaling Dashboard
- **Functionality**: Comprehensive monitoring and management interface for embedding refresh and cache performance
- **Purpose**: Provide visibility into system health and enable manual refresh/cleanup operations
- **Trigger**: User navigates to Scaling tab
- **Progression**: Load metrics → Display stats (versions, volatility, hit rates) → Enable refresh operations → Show recent invalidations
- **Success criteria**: Real-time metrics; one-click refresh operations; clear visibility into system state

### Routing Agent
- **Functionality**: Intelligently select between vector search, keyword search, or hybrid retrieval strategies
- **Purpose**: Match retrieval method to query characteristics for optimal results
- **Trigger**: Query received (after classification)
- **Progression**: Query analysis → Retrieval strategy selection → Execute search → Quality validation → Return results
- **Success criteria**: Measurably better retrieval accuracy vs. single-strategy approach

### ReAct Agent (Iterative Refinement)
- **Functionality**: Implement Reason-Act-Observe loops for self-improving query responses
- **Purpose**: Iteratively refine answers through thought-action-observation cycles
- **Trigger**: Initial response generated
- **Progression**: Initial answer → Self-critique → Additional context retrieval → Response refinement → Quality threshold check → Final answer
- **Success criteria**: Reduced hallucinations; higher answer quality scores

### Generator-Critic Validation
- **Functionality**: Dual-agent pattern where one generates responses and another validates factual accuracy
- **Purpose**: Significantly reduce hallucinations through intelligent verification
- **Trigger**: Response generation complete
- **Progression**: Generate response → Critic evaluates → Identify issues → Re-generate if needed → Validated output
- **Success criteria**: <5% hallucination rate; high faithfulness scores

### Intelligent Document Indexing Agent
- **Functionality**: Analyze incoming documents to determine optimal chunking, metadata extraction, and indexing strategies
- **Purpose**: Transform indexing from static to intelligent, adaptive process
- **Trigger**: Document upload
- **Progression**: Document received → Content analysis → Chunking strategy selection → Metadata generation → Embedding generation → Search index update
- **Success criteria**: Documents processed with context-appropriate strategies; searchable within 30 seconds

### Hybrid Retrieval Engine
- **Functionality**: Combine vector similarity search with keyword matching for comprehensive retrieval
- **Purpose**: Balance semantic understanding with exact term matching
- **Trigger**: Query routing agent selects hybrid mode
- **Progression**: Query → Parallel vector + keyword search → Score fusion → Reranking → Top results
- **Success criteria**: Higher relevance scores vs. single-method retrieval

### Azure OpenAI Integration
- **Functionality**: Leverage Azure OpenAI for embeddings, completions, and agent reasoning
- **Purpose**: Provide enterprise-grade AI with security and compliance
- **Trigger**: Throughout agent workflows (embeddings, classification, generation, validation)
- **Progression**: Agent request → Azure OpenAI API → Response processing → Agent decision making
- **Success criteria**: <2s average response time; 99.9% uptime

### Azure AI Search Integration  
- **Functionality**: Use Azure AI Search for vector similarity and hybrid search
- **Purpose**: Enable fast, scalable semantic search with enterprise features
- **Trigger**: Retrieval agent executes search
- **Progression**: Search request → Azure AI Search API → Result processing → Relevance scoring
- **Success criteria**: Sub-second search results; support for 10,000+ documents

### Configuration Management
- **Functionality**: Secure storage and management of Azure service credentials
- **Purpose**: Enable users to connect their own Azure resources
- **Trigger**: Initial app setup or configuration change
- **Progression**: Settings panel → Input credentials → Validate connection → Store securely → Enable features
- **Success criteria**: Successful connection validation and persistent configuration

## Edge Case Handling
- **Query Ambiguity**: Classification agent identifies unclear queries and prompts for clarification
- **Retrieval Failures**: Automatic fallback from Azure to local search with transparent user notification
- **Agent Loop Prevention**: Maximum iteration limits (3-5) with explicit exit conditions to prevent infinite reasoning loops
- **Conflicting Information**: Critic agent identifies contradictions and presents multiple perspectives
- **Authentication Failures**: Clear error messages with troubleshooting guidance and retry mechanisms
- **Service Unavailability**: Graceful degradation from agentic to basic RAG with user notification
- **Large Documents**: Streaming progress with intelligent chunking agent adapting strategy to content type
- **Invalid Configurations**: Input validation with helpful error messages and example values
- **Network Errors**: Exponential backoff retry with user feedback on retry attempts
- **Context Overflow**: Automatic context compression and summarization when token limits approached
- **Stale Cache Detection**: Automatic identification and cleanup of expired cache entries with configurable TTL by content type
- **Embedding Drift**: Version-based tracking prevents outdated embeddings; automatic invalidation on version mismatch
- **Concurrent Refresh Operations**: Progress tracking prevents duplicate refresh operations on same documents
- **Cache Pressure**: Adaptive TTL shortening for rarely-accessed entries to manage storage efficiently

## Design Direction
The design should feel professional and intelligent, showcasing the sophisticated agentic reasoning happening behind the scenes while remaining approachable. The interface should make visible the agent decision-making process through thoughtful status indicators and reasoning displays, conveying transparency and building user trust in AI decision-making.

## Color Selection
Custom palette - A professional blue-based scheme that conveys trust and intelligence while maintaining excellent readability.

- **Primary Color**: Professional Blue (oklch(0.45 0.15 260)) - Conveys trust, intelligence, and enterprise reliability
- **Secondary Colors**: Light gray backgrounds (oklch(0.96 0.005 240)) for subtle content separation and warm accent touches
- **Accent Color**: Deep charcoal (oklch(0.10 0.005 240)) for attention-grabbing highlights and important status indicators
- **Foreground/Background Pairings**: 
  - Background (Pure White oklch(1.00 0 0)): Dark text (oklch(0.10 0.005 240)) - Ratio 15.8:1 ✓
  - Primary (Professional Blue oklch(0.45 0.15 260)): White text (oklch(1.00 0 0)) - Ratio 9.2:1 ✓
  - Secondary (Light Gray oklch(0.96 0.005 240)): Dark text (oklch(0.35 0.008 240)) - Ratio 12.1:1 ✓
  - Accent (Deep Charcoal oklch(0.10 0.005 240)): White text (oklch(1.00 0 0)) - Ratio 15.8:1 ✓

## Font Selection
Typography should convey professionalism and technical competence while maintaining excellent readability for extended document review sessions.

- **Typographic Hierarchy**:
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter Semibold/24px/normal spacing  
  - H3 (Component Titles): Inter Medium/18px/normal spacing
  - Body Text: Inter Regular/14px/relaxed line height
  - Code/Technical: JetBrains Mono Regular/13px/monospace clarity

## Animations
Animations should convey intelligent system behavior and agent activity, emphasizing the sophisticated reasoning process while maintaining professional polish.

- **Purposeful Meaning**: Animations reveal agent thinking process, route selection, and iterative refinement to build user confidence in AI decisions
- **Hierarchy of Movement**: Query classification indicators, agent workflow progression, retrieval strategy selection, and validation states deserve primary animation focus; subtle pulsing for active agent thinking; smooth transitions between workflow stages

## Component Selection
- **Components**: Cards for agent workflow display and scaling metrics, Timeline for multi-step reasoning visualization, Progress with agent stage indicators and refresh operations, Tabs for feature organization (Query/Upload/Knowledge/Scaling/Azure), Alerts for agent decisions and refresh results, Badges for query complexity, retrieval strategy, cache status, and volatility levels, Accordions for reasoning transparency and source citations, Collapsible sections for sub-query breakdown, Interactive buttons for suggested questions with cached indicators
- **Customizations**: Agent workflow visualization component, query classification indicator, reasoning step timeline, retrieval strategy selector with visual feedback, critic validation display, suggested questions component with category badges and caching indicators, specialized loading states showing which agent is active, scaling dashboard with refresh progress and metrics visualization, cache invalidation history timeline, volatility-based color coding
- **States**: Query interface (idle/classifying/planning/retrieving/generating/validating/expanding), agent cards (thinking/acting/complete/error), document processing (analyzing/chunking/embedding/indexing), configuration (connected/disconnected/degraded), suggested questions (clickable/loading/disabled/cached), refresh operations (idle/scanning/processing/completed), cache entries (fresh/stale/invalidated)
- **Icon Selection**: Brain for AI reasoning, Route for query routing, Tree for query decomposition, MagnifyingGlass for retrieval, Shield for validation/critic, Cloud for Azure services, Check for validation success, Sparkle for query expansion, Question for clarification category, TreeStructure for related topics, Lightbulb for deeper insights, ArrowsOutSimple for broader context, Lightning for cached results, Database for embeddings, ArrowsClockwise for refresh, ChartBar for metrics, Trash for cleanup operations, Clock for TTL/age, Warning for high volatility
- **Spacing**: Generous padding (1.5rem) for agent workflow cards and scaling dashboard, consistent gaps (1rem) for reasoning steps and metrics grids, tight spacing (0.5rem) for inline indicators and badges, extra space (2rem) between major workflow stages, comfortable spacing (0.5rem) between suggested questions, grid layouts (2-4 columns) for metrics display
- **Mobile**: Agent workflow timeline becomes vertical, reasoning steps stack with full width, query interface adapts with collapsible agent details, configuration forms single-column, document cards stack with essential info prioritized, suggested questions display full width with stacked layout, scaling dashboard metrics collapse to single column, refresh operations show simplified progress