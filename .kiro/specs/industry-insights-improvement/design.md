# Design Document

## Overview

This design improves the industry insights functionality by implementing robust error handling, consistent data formatting, configurable caching, comprehensive validation, and graceful onboarding state management. The solution maintains backward compatibility while enhancing reliability and maintainability.

## Architecture

The improved system follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────┐
│           API Layer                 │
│  (getIndustryInsights function)     │
└─────────────────────────────────────┘
                    │
┌─────────────────────────────────────┐
│        Service Layer                │
│  (Business Logic & Orchestration)   │
└─────────────────────────────────────┘
                    │
┌─────────────────────────────────────┐
│       Validation Layer              │
│  (Data Validation & Sanitization)   │
└─────────────────────────────────────┘
                    │
┌─────────────────────────────────────┐
│        Data Layer                   │
│  (Database & External API Access)   │
└─────────────────────────────────────┘
```

## Components and Interfaces

### 1. Configuration Management

**Purpose**: Centralize all configurable values and environment validation

```javascript
// config/insights.js
export const INSIGHTS_CONFIG = {
  CACHE_DURATION_DAYS: 7,
  MAX_RETRY_ATTEMPTS: 3,
  OPENAI_MODEL: "gpt-3.5-turbo",
  VALIDATION_BOUNDS: {
    GROWTH_RATE_MIN: -100,
    GROWTH_RATE_MAX: 1000,
    SALARY_MIN: 0,
    SALARY_MAX: 1000000,
  },
};
```

### 2. Data Validation Layer

**Purpose**: Validate and sanitize AI responses and user data

```javascript
// utils/validation.js
export interface InsightsData {
  salaryRanges: SalaryRange[];
  growthRate: number;
  demandLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  topSkills: string[];
  marketOutlook: 'POSITIVE' | 'STABLE' | 'NEGATIVE';
  keyTrends: string[];
  recommendedSkills: string[];
}

export function validateInsightsData(data: any): InsightsData;
export function validateUserState(user: any): UserValidationResult;
```

### 3. Error Handling System

**Purpose**: Provide structured error responses with appropriate user messaging

```javascript
// utils/errors.js
export class InsightsError extends Error {
  constructor(type, message, details = {}) {
    super(message);
    this.type = type;
    this.details = details;
  }
}

export const ERROR_TYPES = {
  CONFIGURATION: "CONFIGURATION_ERROR",
  ONBOARDING: "ONBOARDING_INCOMPLETE",
  VALIDATION: "DATA_VALIDATION_ERROR",
  EXTERNAL_API: "EXTERNAL_API_ERROR",
  DATABASE: "DATABASE_ERROR",
};
```

### 4. Cache Management

**Purpose**: Handle concurrent requests and cache invalidation logic

```javascript
// utils/cache.js
export class InsightsCache {
  static async getOrGenerate(userId, industry, generator);
  static isExpired(insight);
  static calculateNextUpdate();
}
```

### 5. AI Service Layer

**Purpose**: Handle OpenAI API interactions with retry logic and validation

```javascript
// services/aiService.js
export class AIInsightsService {
  static async generateInsights(industry);
  static validateApiKey();
  static buildPrompt(industry);
  static parseResponse(response);
}
```

## Data Models

### Enhanced Response Structure

```javascript
// Successful response
{
  success: true,
  data: InsightsData,
  metadata: {
    generatedAt: Date,
    nextUpdate: Date,
    source: 'cache' | 'generated'
  }
}

// Error response
{
  success: false,
  error: {
    type: string,
    message: string,
    action?: string, // e.g., "complete_onboarding"
    redirectUrl?: string
  }
}

// Onboarding incomplete response
{
  success: false,
  error: {
    type: 'ONBOARDING_INCOMPLETE',
    message: 'Please complete your profile setup to view industry insights',
    action: 'complete_onboarding',
    redirectUrl: '/onboarding'
  }
}
```

### Normalized Data Schema

```javascript
// Consistent camelCase naming
{
  salaryRanges: [
    {
      role: string,
      min: number,
      max: number,
      median: number,
      location: string
    }
  ],
  growthRate: number, // percentage as decimal
  demandLevel: 'HIGH' | 'MEDIUM' | 'LOW',
  topSkills: string[],
  marketOutlook: 'POSITIVE' | 'STABLE' | 'NEGATIVE', // camelCase
  keyTrends: string[], // camelCase
  recommendedSkills: string[]
}
```

## Error Handling

### Error Classification and Response Strategy

1. **Configuration Errors**: Missing API keys, invalid environment setup

   - Log: Full error details for debugging
   - User: Generic "service unavailable" message
   - Action: Alert administrators

2. **Onboarding Errors**: Incomplete user profile

   - Log: User ID and missing fields
   - User: Friendly message with next steps
   - Action: Redirect to onboarding

3. **Validation Errors**: Invalid data from AI or database

   - Log: Validation failures and raw data
   - User: "Unable to process insights" message
   - Action: Retry with fallback data

4. **External API Errors**: OpenAI API failures

   - Log: API response and request details
   - User: "Insights temporarily unavailable"
   - Action: Implement retry logic with exponential backoff

5. **Database Errors**: Connection or query failures
   - Log: Database error details
   - User: "Unable to save insights"
   - Action: Retry database operations

### Concurrent Request Handling

```mermaid
sequenceDiagram
    participant U1 as User 1
    participant U2 as User 2
    participant C as Cache
    participant AI as AI Service
    participant DB as Database

    U1->>C: Request insights
    U2->>C: Request insights (same user)
    C->>C: Check if generation in progress
    C->>AI: Generate insights (once)
    C->>U2: Wait for generation
    AI->>DB: Save insights
    DB->>C: Return insights
    C->>U1: Return insights
    C->>U2: Return same insights
```

## Testing Strategy

### Unit Tests

- Validation functions with edge cases
- Error handling for each error type
- Data transformation utilities
- Cache management logic

### Integration Tests

- End-to-end insight generation flow
- Database operations with real schema
- OpenAI API integration with mocked responses
- Concurrent request handling

### Error Scenario Tests

- Missing environment variables
- Invalid AI responses
- Database connection failures
- Malformed user data
- Expired cache scenarios

### Performance Tests

- Concurrent user requests
- Large dataset validation
- Cache hit/miss ratios
- API response time under load

## Implementation Approach

### Phase 1: Core Infrastructure

1. Set up configuration management
2. Implement error handling system
3. Create validation utilities
4. Add comprehensive logging

### Phase 2: Service Layer

1. Refactor AI service with retry logic
2. Implement cache management
3. Add concurrent request handling
4. Update database operations

### Phase 3: API Layer

1. Update main function with new architecture
2. Implement structured response format
3. Add onboarding state handling
4. Ensure backward compatibility

### Phase 4: Testing & Validation

1. Add comprehensive test suite
2. Performance testing and optimization
3. Error scenario validation
4. Documentation updates
