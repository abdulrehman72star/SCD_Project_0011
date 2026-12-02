# SpendWise - Student Expense Tracker
**Course:** Software Construction and Development (SCD)
**Group members:** _(add names and roll numbers)_
**Repository:** _(add GitHub link)_  **Live demo:** _(add Vercel link)_

---

## 1. Project Overview
SpendWise is a lightweight web application that lets students record their income and expenses, view a summary and a category breakdown, and set a monthly budget. It runs entirely in the browser and is deployed as a static site.

**Problem.** Many students do not track where their money goes and run out before the month ends. Existing finance apps are often too complex or need accounts. SpendWise offers a fast, no-signup alternative focused on the essentials.

## 2. Objectives
1. Let a student record income and expenses in under a few seconds.
2. Show totals and spending per category so habits become visible.
3. Warn the student when spending approaches or exceeds a monthly budget.
4. Apply sound construction practices: layered design, modular code, documentation, automated tests.
5. Keep the project simple to run and deploy (GitHub + Vercel).

## 3. Requirements

### 3.1 Functional requirements
| ID | Requirement |
|---|---|
| FR1 | The user can add an income or expense transaction (type, amount, category, date, optional description). |
| FR2 | The system validates input and shows a clear error for invalid data. |
| FR3 | The user can delete a transaction. |
| FR4 | The user can filter transactions by month. |
| FR5 | The system shows total income, total expenses and balance for the selected period. |
| FR6 | The system shows expenses grouped by category with percentages. |
| FR7 | The user can set a monthly budget; the system shows ok / warning / over-budget status. |
| FR8 | Data persists between visits. |

### 3.2 Non-functional requirements
| ID | Requirement |
|---|---|
| NFR1 | Usability: works on mobile and desktop; form fields have labels. |
| NFR2 | Maintainability: layered, modular code; business logic separate from UI and storage. |
| NFR3 | Reliability: corrupted stored data must not crash the app. |
| NFR4 | Security: user input is never inserted as HTML. |
| NFR5 | Portability: no build step; deployable on any static host. |
| NFR6 | Testability: logic can be tested without a browser. |

### 3.3 Business rules
- Amount is a number greater than zero, rounded to two decimals.
- Category must belong to the chosen type.
- Date must be a real calendar date.
- Description is at most 80 characters.
- Budget warning at 80% of the limit; "over budget" above 100%.

## 4. System Design

### 4.1 Architecture
A three-layer design plus a model:

- **UI layer** (`main.js`, `ui/render.js`) - reads input, renders results.
- **Service layer** (`services/`) - business logic.
- **Repository layer** (`repositories/`) - persistence in `localStorage`.
- **Model** (`models/Transaction.js`) - entity and validation.

`main.js` is the composition root: it creates the repositories and injects them into the services (dependency injection). Dependencies point downward only (UI -> Service -> Repository).

### 4.2 Technology
HTML5, CSS3, JavaScript (ES modules), `localStorage`, Node.js built-in test runner, GitHub Actions, Vercel.

### 4.3 Coding standards
- `camelCase` for functions/variables, `PascalCase` for classes, `UPPER_SNAKE_CASE` for constants.
- One responsibility per module; JSDoc on public functions.
- No magic numbers; configuration in `config/constants.js`.
- Private class fields (`#field`) hide internal state.

## 5. Diagrams
(GitHub renders these Mermaid diagrams automatically. To paste into Word, open them at mermaid.live and export as an image.)

### 5.1 Use Case Diagram
```mermaid
flowchart LR
    U([Student])
    subgraph SpendWise
        UC1([Add transaction])
        UC2([Delete transaction])
        UC3([Filter by month])
        UC4([View summary])
        UC5([View category breakdown])
        UC6([Set monthly budget])
        UC7([View budget status])
    end
    U --- UC1
    U --- UC2
    U --- UC3
    U --- UC4
    U --- UC5
    U --- UC6
    U --- UC7
    UC1 -. includes .-> V([Validate input])
    UC6 -. includes .-> V
```

### 5.2 Class Diagram
```mermaid
classDiagram
    class Transaction {
        +string id
        +string type
        +number amount
        +string category
        +string description
        +string date
    }
    class TransactionRepository {
        -storage
        +getAll() List~Transaction~
        +add(transaction)
        +remove(id) boolean
    }
    class BudgetRepository {
        -storage
        +getLimit() number
        +setLimit(limit)
    }
    class TransactionService {
        -repository
        +add(input) Transaction
        +remove(id) boolean
        +list(filters) List~Transaction~
    }
    class BudgetService {
        -repository
        +getLimit() number
        +setLimit(value)
        +status(spent) BudgetStatus
    }
    class ReportService {
        +summarize(transactions) Summary
        +expensesByCategory(transactions) List
    }
    class ValidationError
    class Renderer {
        +renderSummary()
        +renderBudget()
        +renderBreakdown()
        +renderTransactions()
    }
    class Main {
        +init()
        +refresh()
    }
    TransactionService --> TransactionRepository : uses
    TransactionService ..> Transaction : creates
    BudgetService --> BudgetRepository : uses
    Transaction ..> ValidationError : throws
    BudgetService ..> ValidationError : throws
    Main --> TransactionService
    Main --> BudgetService
    Main ..> ReportService
    Main --> Renderer
    TransactionRepository o-- Transaction
```

### 5.3 Activity Diagram - Add a transaction
```mermaid
flowchart TD
    A((Start)) --> B[User fills in the form and clicks Add]
    B --> C{Input valid?}
    C -- No --> D[Show error message]
    D --> B
    C -- Yes --> E[Create immutable Transaction]
    E --> F[Save to localStorage]
    F --> G[Recalculate summary, budget status and breakdown]
    G --> H[Re-render the page]
    H --> I((End))
```

### 5.4 Sequence Diagram - Add a transaction
```mermaid
sequenceDiagram
    actor User
    participant UI as main.js
    participant TS as TransactionService
    participant M as createTransaction
    participant TR as TransactionRepository
    participant LS as localStorage
    participant R as ReportService / Renderer

    User->>UI: submit form
    UI->>TS: add(input)
    TS->>M: createTransaction(input, id)
    alt invalid input
        M-->>TS: throw ValidationError
        TS-->>UI: ValidationError
        UI-->>User: show error
    else valid input
        M-->>TS: Transaction
        TS->>TR: add(transaction)
        TR->>LS: setItem(list)
        TS-->>UI: Transaction
        UI->>TS: list(month)
        TS-->>UI: transactions
        UI->>R: summarize, breakdown, render
        R-->>User: updated page
    end
```

### 5.5 Data Flow Diagrams

**Level 0 (context)**
```mermaid
flowchart LR
    S[Student] -- transaction data, budget, month --> P((SpendWise))
    P -- summary, breakdown, budget status, list --> S
```

**Level 1**
```mermaid
flowchart LR
    S[Student]
    P1((1. Validate and record transaction))
    P2((2. Manage budget))
    P3((3. Generate reports))
    D1[(D1 Transactions)]
    D2[(D2 Budget)]

    S -- transaction input --> P1
    P1 -- validation errors --> S
    P1 -- valid transaction --> D1
    S -- budget limit --> P2
    P2 -- limit --> D2
    D1 -- transactions --> P3
    D2 -- limit --> P3
    S -- month filter --> P3
    P3 -- summary, breakdown, budget status, list --> S
```

### 5.6 Entity Relationship Diagram
Data is stored as JSON in `localStorage`; the ERD shows the logical model.
```mermaid
erDiagram
    CATEGORY ||--o{ TRANSACTION : classifies
    CATEGORY {
        string name PK
        string type "income or expense"
    }
    TRANSACTION {
        string id PK
        string type
        decimal amount
        string category FK
        string description
        string date "YYYY-MM-DD"
    }
    BUDGET {
        decimal monthly_limit "single value"
    }
```
Note: categories are a fixed list in `constants.js`, not stored data. Budget is a single value and is not related to individual transactions; it is compared with the month's total expenses.

## 6. Implementation

### 6.1 Folder structure
See `README.md`. Each folder has one responsibility (config, models, repositories, services, ui, utils).

### 6.2 Key design decisions
| Decision | Reason |
|---|---|
| Repository pattern | Storage can change (e.g. to an API) without touching business logic. |
| Dependency injection | Tests inject an in-memory storage; no browser needed. |
| Immutable `Transaction` (`Object.freeze`) | Prevents accidental modification after validation. |
| `ValidationError` class | UI can tell user mistakes from real bugs and only show the former. |
| Amounts rounded with `round2` | Avoids floating-point errors such as `0.1 + 0.2`. |
| `textContent` instead of `innerHTML` | Prevents XSS from user-entered descriptions. |
| Constants file | No magic numbers; currency and categories change in one place. |
| Static hosting | No server to maintain; free deployment on Vercel/GitHub Pages. |

### 6.3 Code documentation
Public functions and classes carry JSDoc comments describing parameters, return values and errors thrown.

## 7. Testing

### 7.1 Approach
Unit tests with Node's built-in `node:test` (no dependencies). Run with `npm test`. GitHub Actions runs them on every push.

### 7.2 Test cases
| Area | Test | Expected |
|---|---|---|
| Model | Valid input | Transaction created, amount rounded to 2 decimals |
| Model | Description with spaces | Trimmed |
| Model | Bad type, zero/negative/non-numeric amount, wrong category, impossible date (2026-02-31), wrong date format, description over 80 chars | `ValidationError` |
| Model | Modify returned transaction | `TypeError` (immutable) |
| Transaction service | Add then list | One transaction returned |
| Transaction service | Add invalid input | Rejected, nothing stored |
| Transaction service | List | Newest first; month and type filters work |
| Transaction service | Remove | `true` first time, `false` second time |
| Repository | Corrupted stored JSON | Treated as empty list |
| Report service | Totals with 0.1 + 0.2 | Exact result, no float drift |
| Report service | Empty list / only income | Zeros / empty breakdown |
| Report service | Category grouping | Grouped, sorted largest first, income ignored |
| Budget service | No limit set | State `none` |
| Budget service | 500, 800, 1000, 1000.01 against 1000 | ok, warning, warning, over |
| Budget service | Invalid limits (0, -10, 'abc', '') | `ValidationError` |

### 7.3 Manual UI checks
Add income and expense, switch month, delete, set budget and watch the status change, reload the page to confirm persistence, enter `<b>x</b>` as description and confirm it appears as plain text.

## 8. Results
- **Automated tests:** 16 tests, 16 passed, 0 failed.
- All functional requirements FR1-FR8 are implemented and demonstrable.
- The app deploys as a static site with no build step.
- Layering keeps the UI free of business rules, and the logic is testable without a browser.

**Limitations:** data is stored per browser (no sync or login); no editing of existing transactions; one budget for all months; UI rendering is checked manually, not by automated tests.

**Future work:** edit transactions, CSV export, charts, per-category budgets, cloud sync with accounts.

## 9. Conclusion
SpendWise solves a real student problem with a small, well-structured codebase. Separating UI, services and repositories made the code easy to test, explain and extend, which were the main goals of the course.
