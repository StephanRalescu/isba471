---
title: "Course Project: Design and Build an Operational Agentic AI Workflow"
course: ISBA 471 — Spring 2027
weight: "Major assignment 25% (250 pts) + Project 45% (450 pts)"
status: DRAFT v1 for instructor review
---

# Course Project: Design and Build an Operational Agentic AI Workflow

## What you will do

Over the semester you will take one real business process from **how it works today** to **an AI-assisted workflow that actually runs**. You will follow the same sequence professional process teams use:

1. **Discover** the current process and model it as it is (**as-is model**, BPMN 2.0).
2. **Analyze** where it wastes time, makes errors, or frustrates people (**process improvement analysis**, PIA).
3. **Redesign** it as a **to-be model** that assigns each task to a **human**, an **AI agent**, or a **system**.
4. **Build** the to-be model as an operational workflow in Make.
5. **Test, document, and demonstrate** it in a 10-minute video.

The **Major assignment** (steps 1–3) produces the blueprint. The **Project** (steps 4–5) builds it.

## Choose your track (Week 1 survey)

| | **Individual track** | **Team track — real client** |
|---|---|---|
| Who | You alone | Team of 3–4, formed by the instructor from the Week 1 survey |
| Process source | A case from the course **case bank**, or your own use case (e.g., from your job) with approval | A **real organization** that agrees to work with your team |
| Discovery | Case narrative, documents, and a recorded "stakeholder interview" | Interviews with your client contact |
| Scope | Smaller (see minimum scope below) | Larger (see minimum scope below) |
| Grading | Your work | Team work, adjusted by peer evaluation; reflection is individual |

Both tracks follow the same weekly schedule and the same grading criteria. The team track has more scope and the extra demands of working with a client. It is also the closest thing to a professional engagement you can put on a résumé.

**Minor assignments 1–3 are always individual**, whatever your track.

## Minimum scope

Your to-be workflow must include, at minimum:

| Element | Individual | Team |
|---|---|---|
| AI agent steps (a Make AI Agent or LLM-based decision step) | 1 | 2 or more, or a multi-agent pattern |
| External data source or open-source tool/agent integration (API, MCP server, database, sheet) | 1 | 2 or more |
| Human-in-the-loop checkpoints (approval, review, or escalation) | 1 | 2 or more |
| Error/exception path (what happens when the agent is wrong or a call fails) | Required | Required, plus logging/monitoring |
| Client acceptance | — | Required (Week 13) |
| Handoff package for the process owner | Documentation | Documentation + exported blueprint + BPMN files for the client |

## Milestones and points

All deadlines are **Sundays at 11:59 PM ET** unless noted. All work ends **Sunday, April 25 (Week 14)**. Week 15 is a buffer week with no new deadlines.

| Week | Due | Deliverable | Points | Individual track | Team track |
|---|---|---|---|---|---|
| 1 | Jan 17 | Track survey | — | Choose track | Choose track; list any client leads you have |
| 2 | Jan 24 | Setup | — | Pick 2 candidate cases (or propose your own) | Teams announced; submit client lead list |
| 3 | Jan 31 | **P1 Proposal** | 40 | Chosen process, why it matters, stakeholders, success measures | Same, **plus a signed Client Participation Agreement** and a scheduled kickoff interview |
| 4 | Feb 7 | Discovery | — | Review case materials | **Client kickoff interview held**; discovery notes uploaded |
| 7 | Feb 28 | **Major Part A: as-is model** | 75 | As-is BPMN from case materials + discovery notes | As-is BPMN **validated by your client** (their written confirmation or corrections) |
| 9 | Mar 21 | **Major Part B: PIA + to-be model** | 175 | PIA + to-be BPMN with human/agent/system labels | Same, **reviewed by your client** |
| 10 | Mar 28 | **P2 Workflow shell** | 70 | Make scenario skeleton that mirrors the to-be model | Same |
| 11 | Apr 4 | **P3 Configured build** | 100 | Agents, data, and checkpoints configured; runs on sample data | Same; **peer evaluation #1** (feedback only) |
| 12 | Apr 11 | **P4 Test & evaluation log** | 60 | Test cases, results, failures, fixes, cost notes | Same; **client walkthrough** of the build |
| 13 | Apr 18 | Draft video (optional) | — | Optional feedback | **Client acceptance demo**; draft video optional |
| 14 | Apr 25 | **P5 Demo video** | 70 | 10-minute demo video | Same |
| 14 | Apr 25 | **Final product** | 110 | Workflow shared with instructor + documentation (90) + individual reflection (20) | Same; plus **peer evaluation #2** and the **client feedback form** |
| | | **Total** | **700** | Major assignment 250 + Project 450 = 70% of the course grade | |

## Deliverable details

### P1 Proposal (Week 3) — 40 pts
One to two pages:
- the process and the organization (or case), and who owns the process;
- why it is worth improving: volume, delay, errors, cost, or frustration, with any numbers you have;
- stakeholders and the people who would use the new workflow;
- what success would look like (2–3 measurable outcomes);
- known constraints: data sensitivity, systems involved, approvals needed.

**Team track:** attach the signed **Client Participation Agreement** and the kickoff interview date.

### Major Part A — As-is model (Week 7) — 75 pts
- A BPMN 2.0 as-is model (Camunda Modeler .bpmn file, or Visio .vsdx) with pools/lanes for the roles involved, the events, tasks, gateways, data objects/stores, and rework loops that really occur.
- Discovery notes: who you spoke with, or which case materials you used, and what you learned.
- **Team track:** your client's written confirmation that the model reflects reality, or their corrections and your revisions.

### Major Part B — Process improvement analysis + to-be model (Week 9) — 175 pts
- **PIA** (2–4 pages):
  - issues found (waste, delays, errors, handoffs, rework), with evidence;
  - root causes;
  - redesign options considered and why you chose yours;
  - risks of using AI agents here (wrong outputs, bias, privacy, cost) and how your design controls them.
- **To-be BPMN model.** Label every task **[Human]**, **[Agent]**, or **[System]**. Mark human-in-the-loop checkpoints and the exception path.
- **Team track:** client review notes on the to-be model.

### P2 Workflow shell (Week 10) — 70 pts
A Make scenario whose structure mirrors your to-be model: trigger, routers/filters for gateways, placeholder modules for each task, error handlers. Include a one-page **mapping table** (BPMN element → Make module) and the exported scenario blueprint.

### P3 Configured build (Week 11) — 100 pts
The shell made functional:
- agents configured: instructions, tools, constraints;
- external data or open-source tool integrations connected;
- human checkpoints working (e.g., approval by email, form, or chat);
- runs end-to-end on **sample data**.

Submit the blueprint, screenshots of a successful run, and a short change log.

### P4 Test & evaluation log (Week 12) — 60 pts
- At least **8 test cases** (individual) or **12** (team): normal cases, edge cases, and cases where the agent should escalate to a human.
- For each case: input, expected result, actual result, pass/fail, and any fix you made.
- An analysis of agent errors and how the human checkpoints caught them.
- Operations/credits used per run, and what that would cost at the real process volume.

### P5 Demo video (Week 14) — 70 pts
Maximum 10 minutes, captioned. Cover:
1. the problem and the as-is process (≤ 2 min);
2. the to-be design and why;
3. a **live run** of the workflow, including one human checkpoint and one exception;
4. results from your testing;
5. limitations and next steps.

**Team track:** every member speaks. Show nothing your client considers confidential (see Client rules).

### Final product (Week 14) — 110 pts
- **Working workflow (90 pts):** shared with the instructor (per instructions in Canvas), plus documentation (setup, how to run, how to maintain, known limitations) and final BPMN files.
- **Individual reflection (20 pts, everyone):** 1–2 pages on what you learned, what you would do differently, and (team track) your own contribution.

## Team track: working with a real client

### Who can be a client
A small business, nonprofit, NKU office or department, student organization, or a team member's employer (with their manager's written approval). The instructor approves every client in Week 3. A client run by a team member's family must be disclosed and approved.

### What the client commits to
Four touchpoints of about 30–45 minutes each. These can be video calls, or recorded or emailed answers if live meetings are hard:

| Week | Touchpoint |
|---|---|
| 4 | Kickoff interview: how the process works today |
| 7 | Validate the as-is model |
| 9 | Review the to-be model |
| 13 | Acceptance demo of the working workflow |

At the end, the client completes a short feedback form. The instructor uses it as input, but **the instructor assigns all grades**.

### Client rules (non-negotiable)
1. **No real personal or confidential data in your workflow or in any AI tool.** Use synthetic or redacted sample data that the client provides or approves.
2. **No client production systems or credentials.** Use test/sandbox accounts, copies, or mock data sources.
3. **The workflow lives in your course Make account.** The client receives the exported blueprint, BPMN files, and documentation. Whether they deploy it later, on their own account, is entirely their decision. Student work is provided as-is, with no warranty.
4. **Confidentiality:** your demo video and documents are shared only in Canvas unless the client agrees otherwise. If the client asks for an NDA, bring it to the instructor before signing anything.
5. **Professional conduct:** respond to the client within 2 business days, and always copy your team on client email.

### If a client drops out
If your client is unresponsive for two weeks, or withdraws, tell the instructor immediately. Your team switches to the closest case-bank case and keeps the work done so far where it still fits. There is no penalty if you report the problem promptly.

### Team roles (combine as needed in teams of 3)
- **Client lead / project manager:** schedule, client communication, deadlines.
- **Process analyst:** discovery, BPMN models, PIA.
- **Workflow engineer:** Make scenario build and testing.
- **Agent & integration lead:** agent instructions, tools, data sources, evaluation.

Everyone contributes to the models, the build, and the video. Roles define who leads, not who does all the work.

### Peer evaluation
- Twice: Week 11 (feedback only) and Week 14 (counts).
- Each member rates every teammate's contribution.
- Your **peer factor** is your average rating divided by your team's average rating, capped between **0.80 and 1.05**. It multiplies your share of all team-graded work: the Major assignment and P1–P5 plus the 90-pt part of the Final product.
- Reflections and Minor assignments are never adjusted. The instructor may override the factor when evidence supports it.

## Individual track: case bank
Each case comes with a narrative, written business rules, sample documents, a synthetic dataset, and a recorded stakeholder interview. That way individual students practice discovery too. *(Cases to be finalized by Week 1.)* Planned cases:
1. Insurance premium refund processing (based on a professional student model)
2. IT help-desk ticket triage and routing
3. Accounts-payable invoice approval
4. University admissions document intake
5. E-commerce returns and refunds
6. Nonprofit volunteer onboarding
7. Customer complaint handling

**Own use case:** propose it in Week 2. The same data rules apply as for clients. If it comes from your employer, you need your manager's written OK.

## Grading criteria (summary — full rubrics in Canvas)

| Criterion | Applies to |
|---|---|
| BPMN correctness and readability (BPMN 2.0 rules, clear labels, correct gateways and flows) | Major A, Major B |
| Quality of analysis (evidence, root causes, justified redesign) | Major B |
| Sound human / agent / system allocation and risk controls | Major B, P3 |
| Fidelity of the build to the to-be model | P2, P3, Final |
| Operational: runs end-to-end on test cases, handles exceptions | P3, P4, Final |
| Agent design (clear instructions, appropriate tools, constraints) | P3, Final |
| Testing rigor and honest evaluation | P4 |
| Communication (video clarity, documentation, client professionalism) | P5, Final |

## Academic integrity and AI use
You may use AI assistants (including to help build your workflow). Disclose how you used them in your documentation and reflection. You are responsible for everything you submit, including errors an AI tool introduced.
