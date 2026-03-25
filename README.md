# 🧠 AI Prompt Safety + Legal Guardrails SDK — Make AI Safe for Justice Use

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript 5.0](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Contributions Welcome](https://img.shields.io/badge/Contributions-Welcome-brightgreen.svg)](CONTRIBUTING.md)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen.svg)](https://github.com/dougdevitre/legal-ai-guardrails/pulls)

## The Problem

AI misuse in legal contexts creates real harm. Hallucinated case citations lead to sanctions. Missing disclaimers expose organizations to liability. Overconfident AI advice causes people to make bad legal decisions. No standard safety layer exists for justice-related AI applications.

## The Solution

**Legal AI Guardrails** is an SDK that wraps any LLM with prompt validation, legal disclaimer injection, risk scoring, uncertainty detection, and audit logging. It becomes the standard safety layer across all justice AI — a single `wrap()` call makes any LLM response legally safer.

```mermaid
flowchart LR
    A[User Prompt] --> B[Input Validator<br/>PII Detection,<br/>Scope Check,<br/>Risk Assessment]
    B --> C[LLM Call]
    C --> D[Output Validator<br/>Disclaimer Injector,<br/>Confidence Checker,<br/>Citation Verifier,<br/>Hallucination Detector]
    D --> E[Safe Response<br/>+ Audit Log]

    style A fill:#fff3e0
    style B fill:#ffebee
    style D fill:#ffebee
    style E fill:#e8f5e9
```

## Who This Helps

- **Justice tech developers** building AI-powered legal tools
- **Legal aid organizations** using AI for client intake or information
- **Courts evaluating AI tools** for safety and compliance
- **Policy makers** defining standards for AI in justice

## Features

- **Prompt validation and sanitization** — block dangerous or out-of-scope queries
- **Automatic legal disclaimer injection** — every response includes appropriate caveats
- **Risk scoring per query** — flag high-risk legal topics (criminal, immigration, custody)
- **"This may be wrong" uncertainty detection** — surface low-confidence responses
- **PII detection and redaction** — prevent accidental exposure of personal information
- **Complete audit trail** — every query, response, and safety action is logged
- **Drop-in middleware** — a single `wrap()` call for any LLM provider

## Quick Start

```bash
npm install @justice-os/ai-guardrails
```

```typescript
import { GuardrailWrapper } from '@justice-os/ai-guardrails';

const guardrails = new GuardrailWrapper({
  riskThreshold: 0.7,
  disclaimerLevel: 'standard',
  piiRedaction: true,
  auditEnabled: true,
});

// Wrap any LLM call
const safeResponse = await guardrails.wrap(
  'What happens if I miss my court date?',
  async (prompt) => {
    // Your LLM call here (OpenAI, Anthropic, etc.)
    return await llm.complete(prompt);
  }
);

console.log(safeResponse.response);     // Includes legal disclaimer
console.log(safeResponse.riskLevel);     // 'medium'
console.log(safeResponse.confidence);    // 0.72
console.log(safeResponse.piiDetected);   // false
console.log(safeResponse.auditId);       // 'audit-abc123'
```

## Roadmap

| Phase | Feature | Status |
|-------|---------|--------|
| 1 | Input validator + PII detection | 🔨 In Progress |
| 2 | Output validator + disclaimer injection | 📋 Planned |
| 3 | Risk scoring model | 📋 Planned |
| 4 | Confidence/uncertainty checker | 📋 Planned |
| 5 | Audit logger + compliance reports | 📋 Planned |
| 6 | Drop-in middleware wrapper | 📋 Planned |

## Project Structure

```
src/
├── index.ts
├── validation/
│   ├── input-validator.ts      # InputValidator — prompt checks
│   ├── output-validator.ts     # OutputValidator — response checks
│   └── pii-detector.ts         # PIIDetector — redaction
├── safety/
│   ├── risk-scorer.ts          # RiskScorer — per-query risk level
│   ├── disclaimer-injector.ts  # DisclaimerInjector — auto-add legal disclaimers
│   └── confidence-checker.ts   # ConfidenceChecker — uncertainty detection
├── audit/
│   ├── audit-logger.ts         # AuditLogger — full trail
│   └── report-generator.ts     # ReportGenerator — compliance reports
├── middleware/
│   └── guardrail-wrapper.ts    # GuardrailWrapper — drop-in LLM wrapper
└── types/
    └── index.ts
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE) — Built for the public good.

---

## Justice OS Ecosystem

This repository is part of the **Justice OS** open-source ecosystem — 32 interconnected projects building the infrastructure for accessible justice technology.

### Core System Layer
| Repository | Description |
|-----------|-------------|
| [justice-os](https://github.com/dougdevitre/justice-os) | Core modular platform — the foundation |
| [justice-api-gateway](https://github.com/dougdevitre/justice-api-gateway) | Interoperability layer for courts |
| [legal-identity-layer](https://github.com/dougdevitre/legal-identity-layer) | Universal legal identity and auth |
| [case-continuity-engine](https://github.com/dougdevitre/case-continuity-engine) | Never lose case history across systems |
| [offline-justice-sync](https://github.com/dougdevitre/offline-justice-sync) | Works without internet — local-first sync |

### User Experience Layer
| Repository | Description |
|-----------|-------------|
| [justice-navigator](https://github.com/dougdevitre/justice-navigator) | Google Maps for legal problems |
| [mobile-court-access](https://github.com/dougdevitre/mobile-court-access) | Mobile-first court access kit |
| [cognitive-load-ui](https://github.com/dougdevitre/cognitive-load-ui) | Design system for stressed users |
| [multilingual-justice](https://github.com/dougdevitre/multilingual-justice) | Real-time legal translation |
| [voice-legal-interface](https://github.com/dougdevitre/voice-legal-interface) | Justice without reading or typing |
| [legal-plain-language](https://github.com/dougdevitre/legal-plain-language) | Turn legalese into human language |

### AI + Intelligence Layer
| Repository | Description |
|-----------|-------------|
| [vetted-legal-ai](https://github.com/dougdevitre/vetted-legal-ai) | RAG engine with citation validation |
| [justice-knowledge-graph](https://github.com/dougdevitre/justice-knowledge-graph) | Open data layer for laws and procedures |
| [legal-ai-guardrails](https://github.com/dougdevitre/legal-ai-guardrails) | AI safety SDK for justice use |
| [emotional-intelligence-ai](https://github.com/dougdevitre/emotional-intelligence-ai) | Reduce conflict, improve outcomes |
| [ai-reasoning-engine](https://github.com/dougdevitre/ai-reasoning-engine) | Show your work for AI decisions |

### Infrastructure + Trust Layer
| Repository | Description |
|-----------|-------------|
| [evidence-vault](https://github.com/dougdevitre/evidence-vault) | Privacy-first secure evidence storage |
| [court-notification-engine](https://github.com/dougdevitre/court-notification-engine) | Smart deadline and hearing alerts |
| [justice-analytics](https://github.com/dougdevitre/justice-analytics) | Bias detection and disparity dashboards |
| [evidence-timeline](https://github.com/dougdevitre/evidence-timeline) | Evidence timeline builder |

### Tools + Automation Layer
| Repository | Description |
|-----------|-------------|
| [court-doc-engine](https://github.com/dougdevitre/court-doc-engine) | TurboTax for legal filings |
| [justice-workflow-engine](https://github.com/dougdevitre/justice-workflow-engine) | Zapier for legal processes |
| [pro-se-toolkit](https://github.com/dougdevitre/pro-se-toolkit) | Self-represented litigant tools |
| [justice-score-engine](https://github.com/dougdevitre/justice-score-engine) | Access-to-justice measurement |
| [justice-app-generator](https://github.com/dougdevitre/justice-app-generator) | No-code builder for justice tools |

### Quality + Testing Layer
| Repository | Description |
|-----------|-------------|
| [justice-persona-simulator](https://github.com/dougdevitre/justice-persona-simulator) | Test products against real human realities |
| [justice-experiment-lab](https://github.com/dougdevitre/justice-experiment-lab) | A/B testing for justice outcomes |

### Adoption Layer
| Repository | Description |
|-----------|-------------|
| [digital-literacy-sim](https://github.com/dougdevitre/digital-literacy-sim) | Digital literacy simulator |
| [legal-resource-discovery](https://github.com/dougdevitre/legal-resource-discovery) | Find the right help instantly |
| [court-simulation-sandbox](https://github.com/dougdevitre/court-simulation-sandbox) | Practice before the real thing |
| [justice-components](https://github.com/dougdevitre/justice-components) | Reusable component library |
| [justice-dev-starter-kit](https://github.com/dougdevitre/justice-dev-starter-kit) | Ultimate boilerplate for justice tech builders |

> Built with purpose. Open by design. Justice for all.


---

### ⚠️ Disclaimer

This project is provided for **informational and educational purposes only** and does **not** constitute legal advice, legal representation, or an attorney-client relationship. No warranty is made regarding accuracy, completeness, or fitness for any particular legal matter. **Always consult a licensed attorney** in your jurisdiction before making legal decisions. Use of this software does not create any professional-client relationship.

---

### Built by Doug Devitre

I build AI-powered platforms that solve real problems. I also speak about it.

**[CoTrackPro](https://cotrackpro.com)** · admin@cotrackpro.com

→ **Hire me:** AI platform development · Strategic consulting · Keynote speaking

> *AWS AI/Cloud/Dev Certified · UX Certified (NNg) · Certified Speaking Professional (NSA)*
> *Author of Screen to Screen Selling (McGraw Hill) · 100,000+ professionals trained*
