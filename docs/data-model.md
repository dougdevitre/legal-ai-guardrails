# Legal AI Guardrails Data Model

## Entity Relationship Diagram

```mermaid
erDiagram
    GUARDRAIL_CONFIG {
        string id PK
        float riskThreshold
        string disclaimerLevel "minimal | standard | strict"
        boolean piiRedaction
        boolean auditEnabled
        int maxTokens
        string llmProvider
    }

    GUARDRAIL_REQUEST {
        string id PK
        string configId FK
        string input
        string sanitizedInput
        string riskLevel "low | medium | high | critical"
        float riskScore
        boolean piiDetected
        boolean blocked
        datetime timestamp
    }

    PII_DETECTION {
        string id PK
        string requestId FK
        string type "ssn | phone | email | credit-card | address | dob"
        string originalValue
        string redactedValue
        float confidence
        int startPosition
        int endPosition
    }

    RISK_ASSESSMENT {
        string id PK
        string requestId FK
        float score
        string level "low | medium | high | critical"
        json categories
        json matchedPatterns
    }

    LLM_CALL {
        string id PK
        string requestId FK
        string provider "anthropic | openai"
        string model
        string sanitizedPrompt
        string rawResponse
        int inputTokens
        int outputTokens
        float latencyMs
        datetime timestamp
    }

    OUTPUT_VALIDATION {
        string id PK
        string requestId FK
        boolean valid
        json warnings
        boolean hasCitations
        boolean harmfulAdviceDetected
        float confidenceScore
        boolean hedgingDetected
    }

    DISCLAIMER {
        string id PK
        string requestId FK
        string level "minimal | standard | strict | custom"
        string riskLevel
        text disclaimerText
    }

    AUDIT_EVENT {
        string id PK
        string requestId FK
        string eventType "input-validation | pii-detection | risk-scoring | llm-call | output-validation | disclaimer-injection"
        string riskLevel
        boolean passed
        json details
        datetime timestamp
    }

    AUDIT_REPORT {
        string id PK
        datetime periodStart
        datetime periodEnd
        int totalEvents
        int passedCount
        int failedCount
        float passRate
        json byEventType
        json byRiskLevel
        datetime generatedAt
    }

    VIOLATION {
        string id PK
        string reportId FK
        string auditEventId FK
        string severity "warning | error | critical"
        string description
        string action "logged | redacted | blocked | flagged"
        datetime timestamp
    }

    GUARDRAIL_CONFIG ||--o{ GUARDRAIL_REQUEST : governs
    GUARDRAIL_REQUEST ||--o{ PII_DETECTION : detects
    GUARDRAIL_REQUEST ||--|| RISK_ASSESSMENT : scores
    GUARDRAIL_REQUEST ||--o| LLM_CALL : invokes
    GUARDRAIL_REQUEST ||--|| OUTPUT_VALIDATION : validates
    GUARDRAIL_REQUEST ||--o| DISCLAIMER : appends
    GUARDRAIL_REQUEST ||--o{ AUDIT_EVENT : logs
    AUDIT_REPORT ||--o{ VIOLATION : flags
    AUDIT_EVENT ||--o| VIOLATION : triggers
```

## Key Relationships

- A **Guardrail Config** defines the rules and thresholds for the safety pipeline
- Each **Guardrail Request** passes through the full pipeline: PII detection, risk scoring, LLM call, output validation, disclaimer injection
- **PII Detections** record each instance of personally identifiable information found and redacted
- **Risk Assessments** score the input query and categorize the risk type
- **LLM Calls** track the actual model invocation with sanitized inputs and raw outputs
- **Output Validations** check the LLM response for harmful advice, missing disclaimers, and confidence levels
- **Disclaimers** are appended to responses based on the risk level
- **Audit Events** log every step of the pipeline for compliance
- **Audit Reports** aggregate events over a time period with violation flagging
