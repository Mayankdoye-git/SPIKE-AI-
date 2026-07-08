# Requirements Document

## Introduction

This feature focuses on improving the industry insights functionality in the dashboard action file. The current implementation has several issues including inconsistent data formatting, inadequate error handling, hard-coded values, and potential race conditions. This improvement will enhance reliability, maintainability, and user experience of the industry insights system.

## Requirements

### Requirement 1

**User Story:** As a developer, I want consistent data formatting and field naming conventions, so that the API responses are predictable and maintainable.

#### Acceptance Criteria

1. WHEN the AI generates insights THEN the system SHALL use consistent camelCase naming for all fields
2. WHEN processing AI response data THEN the system SHALL validate field names match expected schema
3. WHEN returning insights data THEN the system SHALL ensure all enum values follow consistent formatting
4. IF field names are inconsistent THEN the system SHALL normalize them to camelCase convention

### Requirement 2

**User Story:** As a user, I want robust error handling with meaningful messages, so that I can understand what went wrong when insights fail to load.

#### Acceptance Criteria

1. WHEN the OpenAI API key is missing THEN the system SHALL throw a specific configuration error
2. WHEN the AI API call fails THEN the system SHALL provide detailed error context including the failure reason
3. WHEN JSON parsing fails THEN the system SHALL log the raw response and provide a parsing error message
4. WHEN database operations fail THEN the system SHALL distinguish between connection, query, and data validation errors
5. IF any error occurs THEN the system SHALL log sufficient details for debugging while providing user-friendly messages

### Requirement 3

**User Story:** As a system administrator, I want configurable cache expiration and retry logic, so that the system can adapt to different operational requirements.

#### Acceptance Criteria

1. WHEN setting cache expiration THEN the system SHALL use a configurable constant instead of hard-coded values
2. WHEN insights are expired THEN the system SHALL have configurable retry attempts for failed AI generation
3. WHEN multiple requests occur simultaneously THEN the system SHALL prevent duplicate insight generation for the same user
4. IF cache configuration changes THEN the system SHALL apply new settings without code changes

### Requirement 4

**User Story:** As a user, I want validated and sanitized industry insights data, so that I receive accurate and properly formatted information.

#### Acceptance Criteria

1. WHEN AI returns insights THEN the system SHALL validate all required fields are present
2. WHEN processing salary ranges THEN the system SHALL validate numeric values are reasonable (min < max, positive values)
3. WHEN processing growth rates THEN the system SHALL ensure values are within realistic bounds (-100% to 1000%)
4. WHEN processing skills and trends arrays THEN the system SHALL ensure they contain valid string values
5. IF validation fails THEN the system SHALL provide specific field-level error messages

### Requirement 5

**User Story:** As a user, I want graceful handling of incomplete onboarding states, so that I receive helpful guidance instead of cryptic errors.

#### Acceptance Criteria

1. WHEN a user has not completed onboarding THEN the system SHALL return a structured response indicating the missing steps
2. WHEN checking user industry THEN the system SHALL provide clear next steps for completing onboarding
3. WHEN user data is incomplete THEN the system SHALL return actionable error messages with redirect information
4. IF onboarding is incomplete THEN the system SHALL not attempt to generate insights but provide onboarding guidance
5. WHEN user accesses insights without industry THEN the system SHALL return a user-friendly response object instead of throwing errors

### Requirement 6

**User Story:** As a developer, I want improved code organization and maintainability, so that the industry insights functionality is easier to extend and debug.

#### Acceptance Criteria

1. WHEN organizing code THEN the system SHALL separate data validation into dedicated functions
2. WHEN handling configuration THEN the system SHALL centralize all configurable values
3. WHEN processing AI responses THEN the system SHALL use type-safe data transformation utilities
4. WHEN implementing caching logic THEN the system SHALL use reusable cache management functions
5. IF code structure changes THEN the system SHALL maintain backward compatibility with existing API contracts