# System Diagrams – Campus Lost-and-Found Portal

All diagrams below accurately reflect the implemented MySQL schema (`users`, `categories`, `items`, `claims`), Express.js REST APIs, and React frontend workflows.

---

## 1. DFD Level 0 – Context Diagram

```mermaid
flowchart LR
    Student([Student / Faculty])
    Admin([Campus Administrator])
    System((Campus Lost-and-Found\nPortal System))

    Student -->|Registration, Login, Lost/Found Reports,\nSearch Queries, Claim Proof| System
    System -->|Auth Token, Search Results,\nItem Details, Claim Status| Student

    Admin -->|Login, Review Decisions,\nHandover Verification, User/Item Moderation| System
    System -->|Dashboard Statistics, Pending Claims,\nUser & Item Listings| Admin
```

---

## 2. DFD Level 1 – Main System Processes

```mermaid
flowchart TD
    Student([Student])
    Admin([Administrator])

    P1((1.0\nUser Auth &\nProfile Mgmt))
    P2((2.0\nItem Reporting &\nSearch))
    P3((3.0\nClaim Submission\n& Tracking))
    P4((4.0\nAdmin Review,\nHandover & Moderation))

    D1[(D1: users)]
    D2[(D2: categories)]
    D3[(D3: items)]
    D4[(D4: claims)]
    D5[(D5: uploads/)]

    Student -->|Credentials / Profile| P1
    P1 <-->|Read/Write User| D1

    Student -->|Item Form + Photo| P2
    P2 <-->|Read Categories| D2
    P2 <-->|Read/Write Items| D3
    P2 -->|Save Image| D5

    Student -->|Claim Proof| P3
    P3 -->|Check Open Found Item| D3
    P3 <-->|Create/Read Claims| D4

    Admin -->|Approve/Reject/Handover| P4
    P4 <-->|Update Claim Status & Handover| D4
    P4 <-->|Update Item Status / Delete| D3
    P4 <-->|Manage Users| D1
```

---

## 3. DFD Level 2 – Claim Management

```mermaid
flowchart TD
    Student([Student])
    Admin([Administrator])

    P31((3.1\nValidate Found Item\n& Duplicate Check))
    P32((3.2\nStore Pending\nClaim))
    P33((3.3\nAdmin Review:\nApprove or Reject))
    P34((3.4\nVerify Physical\nHandover))

    D3[(D3: items)]
    D4[(D4: claims)]

    Student -->|item_id + proof_description| P31
    P31 -->|Verify type='found', status='open', not owner| D3
    P31 -->|Check no pending claim| D4
    P31 -->|Valid Request| P32
    P32 -->|INSERT status='pending'| D4

    Admin -->|Approve/Reject + admin_remarks| P33
    P33 -->|UPDATE status, reviewed_by, reviewed_at| D4
    P33 -->|If approved: UPDATE status='claimed'| D3

    Admin -->|Verify Handover| P34
    P34 -->|Verify status='approved' & handover_at IS NULL| D4
    P34 -->|UPDATE handover_at=NOW| D4
    P34 -->|UPDATE status='returned'| D3
```

---

## 4. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ ITEMS : posts
    CATEGORIES ||--o{ ITEMS : categorizes
    ITEMS ||--o{ CLAIMS : receives
    USERS ||--o{ CLAIMS : submits
    USERS ||--o{ CLAIMS : reviews

    USERS {
        int user_id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role "student | admin"
        timestamp created_at
    }

    CATEGORIES {
        int category_id PK
        varchar category_name UK
    }

    ITEMS {
        int item_id PK
        int user_id FK
        int category_id FK
        varchar item_name
        text description
        enum item_type "lost | found"
        varchar location
        date item_date
        varchar image_url
        enum status "open | claimed | returned | closed"
        timestamp created_at
    }

    CLAIMS {
        int claim_id PK
        int item_id FK
        int claimant_id FK
        text proof_description
        enum status "pending | approved | rejected"
        int reviewed_by FK
        text admin_remarks
        timestamp created_at
        datetime reviewed_at
        datetime handover_at
    }
```

---

## 5. Use Case Diagram

```mermaid
flowchart LR
    Student([Student])
    Admin([Administrator])

    subgraph Portal["Campus Lost-and-Found Portal"]
        UC1([Register & Login])
        UC2([Report Lost / Found Item])
        UC3([Browse, Search & Filter Items])
        UC4([View Item Details])
        UC5([Submit Ownership Claim])
        UC6([Track Claims & Manage Listings])
        UC7([Edit Profile])
        UC8([View Platform Statistics])
        UC9([Review Claims: Approve / Reject])
        UC10([Verify Physical Handover])
        UC11([Manage Users & Moderate Items])
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7

    Admin --> UC1
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
```

---

## 6. Activity Diagram

```mermaid
flowchart TD
    Start([Start]) --> Auth{Authenticated?}
    Auth -- No --> Login[Register / Login]
    Login --> Auth
    Auth -- Yes --> Action{Choose Action}

    Action -- Report Item --> FillForm[Fill Item Details & Upload Photo]
    FillForm --> SaveItem[Save Item in MySQL as Open]
    SaveItem --> End([End])

    Action -- Recover Item --> Browse[Browse / Search / Filter Open Items]
    Browse --> Found{Found Item Match?}
    Found -- No --> Browse
    Found -- Yes --> SubmitClaim[Submit Ownership Proof]
    SubmitClaim --> Pending[Claim Saved as Pending]
    Pending --> AdminReview{Admin Decision}
    AdminReview -- Rejected --> RejectedEnd[Claim Marked Rejected]
    RejectedEnd --> End
    AdminReview -- Approved --> Claimed[Item Marked Claimed]
    Claimed --> Pickup[Student Visits Campus Desk]
    Pickup --> Verify[Admin Verifies Handover]
    Verify --> Returned[Item Marked Returned]
    Returned --> End
```

---

## 7. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Frontend (React + Vite :5173)"]
        UI[Pages & Reusable Components]
        Router[React Router DOM]
        Ctx[AuthContext & ToastContext]
        Axios[Axios HTTP Client + JWT Interceptor]
    end

    subgraph Server["Backend (Node.js + Express :5000)"]
        Routes[Express REST Routes]
        MW[Auth, Admin, Multer & Error Middleware]
        Ctrl[MVC Controllers]
        Models[MySQL Models]
        Uploads[(uploads/ Disk Storage)]
    end

    subgraph DB["Database (MySQL 8 :3306)"]
        MySQL[(campus_lost_found\nusers, categories, items, claims)]
    end

    UI --> Router --> Ctx --> Axios
    Axios -->|HTTP /api/* + Bearer JWT| Routes
    Routes --> MW --> Ctrl --> Models
    MW --> Uploads
    Models -->|mysql2 Parameterized Queries| MySQL
```

---

## 8. Student Workflow Diagram

```mermaid
flowchart TD
    S1[Student Registration] --> S2[Student Login]
    S2 --> S3[Student Dashboard]
    S3 --> S4{Need to Report or Search?}
    S4 -- Report --> S5[Report Lost / Found Item]
    S5 --> S6[Item Saved in MySQL]
    S4 -- Search --> S7[Browse & Filter Items]
    S7 --> S8[Select Open Found Item]
    S8 --> S9[Submit Claim Request + Proof]
    S9 --> S10[Track Claim Status in My Claims]
    S10 --> S11[Collect Item at Campus Desk if Approved]
```

---

## 9. Admin Workflow Diagram

```mermaid
flowchart TD
    A1[Admin Login] --> A2[Admin Dashboard & Statistics]
    A2 --> A3{Management Task}
    A3 -- Claims --> A4[View Pending Claims & Proof]
    A4 --> A5{Valid Ownership?}
    A5 -- Reject --> A6[Set Rejected + Admin Remarks]
    A5 -- Approve --> A7[Set Approved & Item Claimed]
    A7 --> A8[Student Arrives for Pickup]
    A8 --> A9[Verify Physical Handover]
    A9 --> A10[Record handover_at & Mark Item Returned]
    A3 -- Items --> A11[Update Item Status or Delete Listing]
    A3 -- Users --> A12[Inspect or Remove Student Accounts]
```
