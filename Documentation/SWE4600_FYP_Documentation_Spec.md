# SWE4600 Final Year Project: Documentation Specification

**Purpose of this file:** Rules and structure an AI agent must follow when writing a SWE4600 Final Year Project report for the Department of Software Engineering, Faculty of Computing, Bayero University Kano (BUK).
**Source:** "SWE4600: Final Year Project Step by Step Guide" by Maryam Ibrahim Mukhtar (August 2024).

> Items marked **[NOTE]** are agent-added clarifications of ambiguities or typos in the source, not rules from the guide.

---

## 0. Project Inputs (fill before writing)

The agent must not invent any of these. Ask the student if missing.

| Field | Value |
|---|---|
| Project title | Design and Implementation of an IT Asset Managment System: A case study of Air Peace Limited|
| Student full name | Umar Abu Sufyan|
| Registration number | CST/22/SWE/00847 |
| Supervisor name | Mrs. Zainab Yakubu Azare |
| Project Coordinator name |Mr. Babangida Sani |
| Head of Department name | Dr. Saratu Yusuf Ilu |
| External Examiner name | |
| Submission month and year | Nov 2026 |
| Target users / organisation | Air Peace Employees |
| Chosen SDLC model | Agile |

---

## 1. General Formatting Rules (apply to the whole document)

- **Font:** Times New Roman, 12 pt, **line spacing 1.5**.
- **Chapter headings:** centered.
- **Sub-section headings:** left-aligned.
- **Body text inside sub-sections:** justified.
- **References:** APA style.
- **Page numbers:** centered at the bottom of the page.
- **Each chapter starts on a new page.**
- **Abbreviations:** write the full term the first time, with the abbreviation in parentheses, e.g. "Entity Relationship (ER)".
- **Figures and tables:**
  - Numbered by chapter: first figure in Chapter 3 is **Figure 3.1**; fourth table in Chapter 4 is **Table 4.4**.
  - Every figure and table must be **referenced in the text** of its chapter.
  - **Tables: label on TOP. Figures: label on the BOTTOM.**
  - Tables, figures and their labels are all **center-aligned**.
- Preliminary pages use **Roman numerals**. The **title page has no page number**. **[NOTE]** Main body (Chapter 1 onward) uses Arabic numerals; the guide only specifies Roman numerals for preliminary pages.

---

## 2. Document Order

1. Preliminary pages (Roman numerals)
2. Chapter One: Introduction
3. Chapter Two: Literature Review
4. Chapter Three: Methodology
5. Chapter Four: Implementation & Testing
6. Chapter Five: Summary, Conclusion and Recommendation
7. Appendix (References, Elicitation evidence, Testing evidence, Code)

---

## 3. Preliminary Pages

Required, in this order:

1. Title Page (no page number)
2. Declaration
3. Certification
4. Dedication
5. Acknowledgement
6. Table of Contents
7. List of Tables
8. List of Figures
9. Abstract

### 3.1 Title Page (centered, in this order)

```
[Title of the Project]

BY

[Name]
[Registration Number]

A PROJECT SUBMITTED TO THE DEPARTMENT OF SOFTWARE ENGINEERING, FACULTY OF
COMPUTING, BAYERO UNIVERSITY KANO, IN PARTIAL FULFILLMENT OF THE REQUIREMENT
FOR THE AWARD OF BACHELOR OF SCIENCE (B.Sc.) DEGREE IN SOFTWARE ENGINEERING

[Month, Year]
```
The "A PROJECT SUBMITTED..." block is in ALL CAPS.

### 3.2 Declaration (heading: DECLARATION)

> I hereby declare that the project titled "**[Project Title]**" submitted to **Department of Software Engineering, Bayero University, Kano**, is a record of an original work done by me under the guidance of **[Name of the Supervisor]**. This project has not been submitted for the award of any other degree or diploma, either in full or in part, to any other institution or university.

Then a signature block: `Signature & Date` / line / `Full Name` / `Registration Number`.
Bold: the project title, "Department of Software Engineering, Bayero University, Kano", and the supervisor's name.

### 3.3 Certification (heading: CERTIFICATION)

> This is to certify that the project titled "**[Project Title]**" is carried out by **[Full Name]** with **[Registration number]**, a student of **Software Engineering Department**, Faculty of Computing, Bayero University Kano. This project has been submitted in partial fulfillment of the requirements for the award of BACHELOR OF SCIENCE (B.Sc.) degree in Software Engineering.

Four signature rows, each with `Name` / role on the left and `Signature & Date` on the right:
1. Project Supervisor
2. Project Coordinator
3. Head of Department
4. External Examiner

### 3.4 Dedication, Acknowledgement

- **Dedication:** the guide gives no format.
- **Acknowledgement:** thanks to individuals, organisations or institutions that helped complete the project.

### 3.5 Table of Contents, List of Tables, List of Figures

- **Table of Contents:** main sections and subsections with page numbers.
- **List of Tables / List of Figures:** each item with its number, title and page, so readers can locate them.

### 3.6 Abstract

- A brief summary written in the **present tense**.
- Must contain:
  1. **Background:** one sentence.
  2. **Clear statement of the aim.**
  3. **Methodology:** one sentence on each chapter.
  4. **Conclusions.**

---

## 4. Chapter One: Introduction

Sections: **1.1 Background of Study, 1.2 Problem Statement, 1.3 Aim and Objectives, 1.4 Significance of the Study, 1.5 Scope, 1.6 Summary**

| Section | Requirements |
|---|---|
| **1.1 Background of Study** | Overview of the topic, summary of existing knowledge, explanation of the problem the research addresses. **Citations are mandatory** (APA in-text, e.g. "Smith and Jones (2018)", "(Ali et al., 2020; Garcia, 2019)"). The sample has four paragraphs: manual/legacy problems, the need for automation, the proposed solution, a closing summary. |
| **1.2 Problem Statement** | Generally **two paragraphs**. Paragraph 1: the problem that is the reason for the project. Paragraph 2: the proposed solution (sample: "Hence the need for an automated system that solves the above mentioned problems"). |
| **1.3 Aim and Objectives** | **Aim:** one statement using an infinitive verb ("The aim of this project is to develop / generate / map / build / investigate / explore ..."). **Objectives:** a formatted list (roman numerals i, ii, iii), each starting "To design and implement ...", showing the sequence of **big steps**, each with a **definable outcome**. |
| **1.4 Significance of the Study** | Importance and potential impact. How the project contributes to existing knowledge, solves a problem, or benefits specific groups. |
| **1.5 Scope** | Boundaries of the study. What the project **will include** (features, users), what it **will not address**, and any limitations or constraints. The sample lists **Features** and **Users**, then states exclusions. |
| **1.6 Summary** | Reinforces the chapter's key takeaways. The sample recaps the problem, the key needs, the objectives, and sets the stage for the following chapters. |

---

## 5. Chapter Two: Literature Review

Sections: **2.1 Introduction, 2.2 Overview of Concept (optional), 2.3 Related Works, 2.4 Summary**
**[NOTE]** The source numbers Related Works as a second "2.2" and Summary as 2.3. Number sequentially (2.1, 2.2, 2.3, 2.4) if the optional Overview is included; otherwise use 2.1 Introduction, 2.2 Related Works, 2.3 Summary.

- **2.1 Introduction:** briefly explain what the chapter contains.
- **Related Works rules:**
  - Review **at least 10 papers** related to the work.
  - Since the project is software development, the papers should be on **projects focused on developing software**.
  - Published **no earlier than 2014** (within the last 10 years).
  - Arrange papers in **ascending or descending chronological order** (pick one and be consistent).
  - Source papers via **Google Scholar**.
  - **Method:** first build a table, then convert each row into a paragraph.
- **Table 2.1: Summary of Related Works** (label on top) has these columns: `Author(s)` | `Year` | `Title` | `Research Focus` | `Programming Languages & Software Type (Methodology)` | `Key Functionalities Identified`.
- **Sample paragraph:** "Ali et al. (2020) investigated automation in student record systems. Their software is web application developed using PHP programming language and MYSQL database. Their application provides functionalities such as automated data backup, attendance tracking and performance analysis."
- **Summary:** summarise everything covered in the chapter.
- **Agent rule:** never fabricate papers, authors, years or findings. Use only sources the student supplies or that are verified to exist.

---

## 6. Chapter Three: Methodology

```
3.1 Introduction
3.2 Project Workflow
3.3 System Development Model
3.4 Analysis of Existing and Proposed System
    3.4.1 Description of Existing System
    3.4.2 Requirement Elicitation
    3.4.3 Requirements Definition
    3.4.4 Requirement Analysis
3.5 System Design
    3.5.1 Description of Proposed System
    3.5.2 Architecture Design
    3.5.3 Database Design
3.6 Summary
```

| Section | Requirements |
|---|---|
| **3.1 Introduction** | Briefly explain what the chapter contains. |
| **3.2 Project Workflow** | A **diagram** showing the stages of the project from start to end. Sample flow: Introduction → Literature Review → Analysis & Design → Implementation and Testing → Writeup → Defence Slides. |
| **3.3 System Development Model** | Choose an SDLC for the project and **briefly explain why** it was selected. |
| **3.4.1 Description of Existing System** | Describe **in detail** how the existing system works, **who interacts with it, and each person's role/function**. Sample format: for each actor (Administrative Staff, Teachers/Faculty, Students) a bold actor name followed by "Role: ...". |
| **3.4.2 Requirement Elicitation** | Detailed explanation of findings from elicitation (e.g. interviews). Sample structure: intro naming the stakeholders interviewed, then per stakeholder **Key Needs** and **Challenges**. **Evidence of elicitation must be attached in the Appendix.** |
| **3.4.3 Requirements Definition** | **User requirements** (use "shall" and "should") and **non-functional requirements**. Sample user requirements: "Administrators shall be able to add, update, and delete student records." Sample NFRs: role-based access control, handling high volumes of concurrent users, reliability with backup and recovery. |
| **3.4.4 Requirement Analysis** | Analyse requirements using a **Use Case diagram** (actors and use cases inside a system boundary) **plus use case descriptions**. |
| **3.5 System Design** | Briefly explain what the section contains. |
| **3.5.1 Description of Proposed System** | Use an **activity and/or sequence and/or state diagram**. |
| **3.5.2 Architecture Design** | Use a **class diagram and/or package diagram**. |
| **3.5.3 Database Design** | Use an **Entity Relationship (ER) diagram**. |
| **3.6 Summary** | Summarise the chapter. |

### 6.1 Use Case Description template (from the guide's sample)

```
Use Case Name:      [name]                       Priority: [High/Medium/Low]
Actor:              [actor]
Description:        [what the use case documents]
Trigger:            [e.g. External]
Preconditions:      [state required before the use case begins]
Normal Course:
  1) ...
  2) ...
  n) The use case ends.
Alternative Course:
  [step reference, e.g. 4b. condition]
  1) ...
Post Conditions:    [state after completion]
Exceptions:
  1) [system message / behaviour]
```

**[NOTE]** The sample's Login use case lists the actor as "Shopper" and mentions a "library management system" although the example project is a Student Record System. That is a copy error in the source. Always use the student's own actor and system names.

---

## 7. Chapter Four: Implementation & Testing

```
4.1 Introduction
4.2 Implementation
    4.2.1 Implementation Tools
    4.2.2 Algorithms of Major Functionality
    4.2.3 Description of System Operation (using sample interfaces)
4.3 Testing
    4.3.1 Unit Testing
    4.3.2 Integration Testing
    4.3.3 System Testing
    4.3.4 Usability Testing
4.4 Summary
```
**[NOTE]** The source numbers testing subsections 4.3.1, 4.3.3, 4.3.4, 4.3.5 (skipping 4.3.2), but the Appendix refers to usability testing as "4.3.5". Either renumber sequentially as above (and fix the appendix cross-references), or keep the source numbering exactly if the supervisor expects it. **Ask the student which to use.** Cross-references to 4.2.2 and 4.3.5 in the Appendix must match whichever numbering is chosen.

| Section | Requirements |
|---|---|
| **4.1 Introduction** | Briefly explain what the chapter contains. |
| **4.2 Implementation** | Briefly explain what the section contains. |
| **4.2.1 Implementation Tools** | State the tools used (operating system, IDE, programming language, database, etc.) and **briefly explain why each was chosen**. |
| **4.2.2 Algorithms of Major Functionality** | Provide the algorithms used to build the system's **major functionalities**. |
| **4.2.3 Description of System Operation** | **Screen captures** of the developed system, arranged so a reader can understand how the system works. Must cover **the same functionalities whose algorithms are in 4.2.2**. |
| **4.3 Testing** | Explain what the section contains. |
| **Unit Testing** | **Unit test cases** of the major functionalities, **aligned to the functionalities in 4.2.2**. |
| **Integration Testing** | **Integration test cases** of the major functionalities. |
| **System Testing** | Explain **how the whole system was tested** to confirm everything works. |
| **Usability Testing** | A usability test of the developed system **using a suitable questionnaire**. Evidence goes in the Appendix. |
| **4.4 Summary** | Summarise the chapter. |

**Agent rule:** test results, screenshots and usability responses must come from the student's real system and real respondents. Never fabricate results.

---

## 8. Chapter Five: Summary, Conclusion and Recommendation

| Section | Requirements |
|---|---|
| **5.1 Summary** | **One paragraph per chapter** summarising the content of all the chapters. |
| **5.2 Conclusion** | Brief introduction to the project, the problem statement, the methodology used, and the **key results obtained** (the functionalities of the software). |
| **5.3 Limitation** | Functionalities that **should be in the system but are not** (example: an online ordering system without a real payment gateway). |
| **5.4 Recommendation** | Areas/functionalities to **expand the project further**. |

---

## 9. Appendix

1. **References:** list of all cited works, APA style.
   - **Every work cited in the text must appear in References.**
   - **Every reference must have been cited in the text.**
2. **Elicitation evidence:** evidence of the elicitation in 3.4.2 (e.g. a copy of the interview questions used).
3. **System/usability testing evidence:** evidence of the usability testing in 4.3.5 (e.g. a copy of the questionnaire and responses).
   **[NOTE]** The source's example text for this item repeats the elicitation wording ("questions used in eliciting the requirements"). It almost certainly means the usability questionnaire.
4. **Codes of major functionality:** code sections aligned to the algorithms in 4.2.2.

---

## 10. Defense Slides (12 slides)

| # | Content |
|---|---|
| 1 | Project title, student name and ID, supervisor name |
| 2 | Outline |
| 3 | Introduction |
| 4 | Problem statement |
| 5 | Aim and objectives |
| 6 | Summary of literature reviewed |
| 7 | Methodology flow |
| 8 | Use case diagram |
| 9 | Summary of implementation tools |
| 10 | Summary of testing stages |
| 11 | Conclusions |
| 12 | References |

---

## 11. Assessment (what the work is graded on)

- **Supervisor: 60 marks.** Covers all chapters and the software.
- **Internal and external defense: 40 marks.** Covers composure, quality of slides, demonstrating the software, and navigating the source code and database.

## 12. Deadlines (relative; exact dates are communicated by the department)

| Milestone | Timing |
|---|---|
| Topic submission and approval | One week after mid-semester |
| Chapters 1 and 2 submission and approval | One week before first-semester exams |
| Chapter 3 submission and approval | First week of second semester |
| Chapters 4 and 5 submission and approval | 4th week of second semester |

---

## 13. Agent Operating Rules

1. **Follow the section numbering and order above exactly.**
2. **Chapter template check:** every chapter opens with an Introduction (or equivalent) and closes with a Summary.
3. **Never fabricate:** citations, papers, interview findings, test results, survey data, screenshots or code output. Use only what the student provides or verified real sources, and flag gaps explicitly.
4. **Consistency:** the objectives in 1.3 must map to the functionalities in 4.2.2, the tests in 4.3, and the results in 5.2. The use cases in 3.4.4 must match the requirements in 3.4.3.
5. **Tense:** Abstract in present tense. **[NOTE]** Elsewhere, use past tense for completed work (as in the guide's chapter summaries) and future tense for the proposed system in Chapter 1, matching the samples.
6. **Citations:** APA in-text citations in Chapters 1 and 2 at minimum; keep citations and the reference list in strict one-to-one correspondence.
7. **Figures/tables:** chapter-based numbering (X.Y), referenced in text, tables captioned above, figures captioned below, all centered.
8. **Abbreviations:** define on first use.
9. **Output format:** if producing a Word document, apply Times New Roman 12 pt, 1.5 spacing, centered chapter headings, left-aligned subheadings, justified body, page numbers centered, page break before each chapter, Roman numerals for preliminary pages with none on the title page.
10. **Ambiguities:** where this spec is silent (e.g. Dedication wording, TOC depth), use sensible academic conventions and ask the student.
