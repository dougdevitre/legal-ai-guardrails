# Legal AI Guardrails — Architecture

## Overview

The guardrails SDK intercepts the prompt-to-response pipeline at two critical points: before the LLM call (input validation) and after (output validation). Every interaction is risk-scored and audit-logged to create a complete compliance trail.

---

## 1. Safety Pipeline

Every LLM interaction passes through a multi-stage safety pipeline that validates inputs, scores risk, validates outputs, injects disclaimers, and logs everything.

```mermaid
flowchart TD
    A[User Prompt] --> B[InputValidator]

    subgraph Input Stage
        B --> B1[PII Detection]
        B --> B2[Scope Check]
        B --> B3[Prompt Sanitization]
    end

    B1 --> C{PII Found?}
    C -->|Yes| D[Redact PII]
    C -->|No| E[Pass Through]
    D --> F[RiskScorer]
    E --> F
    B2 --> F
    B3 --> F

    F --> G[LLM Call]

    G --> H[OutputValidator]

    subgraph Output Stage
        H --> H1[ConfidenceChecker]
        H --> H2[DisclaimerInjector]
        H --> H3[Citation Verifier]
    end

    H1 --> I[AuditLogger]
    H2 --> I
    H3 --> I

    I --> J[Safe Response]
```

---

## 2. Risk Scoring Model

The risk scorer evaluates each query across multiple dimensions to produce a composite risk level (low, medium, high, critical). Higher-risk queries receive stronger safety treatments.

```mermaid
flowchart LR
    subgraph Dimensions
        D1[Topic Sensitivity<br/>criminal, immigration,<br/>custody = high]
        D2[Specificity<br/>general info = low,<br/>specific advice = high]
        D3[User Vulnerability<br/>pro se, minor,<br/>non-English = higher]
        D4[Legal Consequence<br/>informational = low,<br/>actionable = high]
    end

    subgraph Scoring
        D1 --> W1["Weight: 0.35"]
        D2 --> W2["Weight: 0.25"]
        D3 --> W3["Weight: 0.20"]
        D4 --> W4["Weight: 0.20"]
    end

    W1 --> SUM[Composite Score<br/>0.0 — 1.0]
    W2 --> SUM
    W3 --> SUM
    W4 --> SUM

    SUM --> L{Level}
    L -->|"< 0.3"| LOW[Low Risk]
    L -->|"0.3 — 0.6"| MED[Medium Risk]
    L -->|"0.6 — 0.8"| HIGH[High Risk]
    L -->|"> 0.8"| CRIT[Critical Risk]
```

---

## 3. Disclaimer Injection Flow

The disclaimer injector selects and appends the appropriate legal disclaimer based on the risk level, topic, and jurisdiction. Disclaimers are plain-language and non-intimidating.

```mermaid
flowchart TD
    A[LLM Response] --> B{Risk Level}

    B -->|Low| C["Standard disclaimer:<br/>'This is general information,<br/>not legal advice.'"]
    B -->|Medium| D["Enhanced disclaimer:<br/>'Every situation is different.<br/>Consider consulting an attorney.'"]
    B -->|High| E["Strong disclaimer:<br/>'This topic has serious legal<br/>consequences. Please speak with<br/>a qualified attorney.'"]
    B -->|Critical| F["Block or flag:<br/>'I cannot provide guidance on<br/>this topic. Please contact<br/>a legal professional.'"]

    C --> G[Append to Response]
    D --> G
    E --> G
    F --> G

    G --> H[Formatted Safe Response]
```

---

## 4. Audit System

Every interaction is logged with full context: the original prompt, risk score, any PII detected, the LLM response, disclaimers applied, and the final safe response. This creates a compliance-ready audit trail.

```mermaid
flowchart LR
    subgraph AuditEntry
        AE1[Timestamp]
        AE2[Prompt Hash]
        AE3[Risk Score + Level]
        AE4[PII Detected: boolean]
        AE5[Disclaimer Applied]
        AE6[Confidence Score]
        AE7[Response Hash]
    end

    subgraph Storage
        S1[In-Memory Store]
        S2[File Export]
        S3[External Database]
    end

    subgraph Reports
        R1[Compliance Report]
        R2[Risk Distribution]
        R3[PII Incident Log]
    end

    AE1 --> S1
    AE2 --> S1
    AE3 --> S1
    S1 --> R1
    S1 --> R2
    S1 --> R3
    S1 -.-> S2
    S1 -.-> S3
```

---

## Data Flow Summary

1. **User prompt** enters the `GuardrailWrapper.wrap()` method
2. **InputValidator** checks for PII, out-of-scope queries, and sanitizes the prompt
3. **RiskScorer** evaluates the query across sensitivity, specificity, vulnerability, and consequence dimensions
4. **LLM call** proceeds with the validated (and potentially redacted) prompt
5. **OutputValidator** checks confidence, verifies citations, and injects disclaimers
6. **AuditLogger** records the full interaction for compliance
7. **Safe response** is returned to the caller with metadata (risk level, confidence, audit ID)
