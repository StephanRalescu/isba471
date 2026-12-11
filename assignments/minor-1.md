---
title: 'Minor 1: BPMN model from business rules'
due: minor_1
track: both
rubric:
  - criterion: Covers the business rules
    weight: 30
    full_credit: Every rule below appears in the model, in the right order, with nothing important invented or left out.
  - criterion: Correct BPMN
    weight: 30
    full_credit: Events, tasks, gateways, pools, lanes, message flows and data are used as the BPMN rules require. Every split has a matching join, the loop is well formed, and no sequence flow crosses a pool boundary.
  - criterion: Labels and conventions
    weight: 20
    full_credit: Tasks are verb plus noun, events are states, decision gateways ask a question and their flows give the answers.
  - criterion: Readability
    weight: 10
    full_credit: The flow runs left to right, lines rarely cross, each task is in the right lane, and the picture is legible.
  - criterion: Assumptions note
    weight: 10
    full_credit: Every assumption you made where the rules were silent or unclear is stated in one or two sentences.
---

## What you'll do

Turn a set of business rules into a BPMN 2.0 model. This is the core skill behind your project's as-is and to-be models. Minor assignments are always individual work, whatever your project track.

## The process: laptop loans at the IT Help Desk

The university's IT Help Desk lends laptops to students for up to two weeks. *(The process is fictional.)*

1. A student requests a loan through the Help Desk portal, giving their student ID and the dates they need the laptop.
2. A Help Desk staff member checks the student's eligibility in the Student Records system: the student must be enrolled this term and have no overdue loans.
3. If the student isn't eligible, the staff member emails the student the reason, and the request is closed.
4. If the student is eligible, the staff member checks the loan inventory. If no laptop is available, the request goes on a waitlist: the student is told by email, and the staff member checks the inventory again every morning until a laptop is available.
5. Once a laptop is available, two things happen at the same time: a technician prepares the laptop (resets it and installs the standard software), and the staff member prepares a loan agreement.
6. When both are ready, the staff member emails the student that the laptop can be picked up.
7. At pickup, the student signs the loan agreement. The staff member records the loan in the Loan database and hands over the laptop. The process ends there.

## What your model must include

- A pool for the Help Desk with at least two lanes, and the student as a separate, collapsed pool.
- Message flows for everything that passes between the student and the Help Desk.
- At least one data store, for the systems named in the rules.
- The right gateway for every decision and for the parallel work, each split closed by a matching join.
- The waitlist loop from rule 4, with a timer event for "every morning".
- Start and end events for every way the process can begin and finish.

## What to submit

Upload to the Minor 1 assignment in Canvas:

1. your model file: `.bpmn` from Camunda Modeler, or `.vsdx` from Visio;
2. a PNG of the model (**File → Export As Image** in Camunda Modeler);
3. your assumptions note: one or two sentences for each place where the rules were silent or unclear, in a text file or a PDF.

## Before you submit

Run the "Check your model" list from the [Week 3 lab](../../labs/bpmn-drills/#check-your-model). Then walk a token through every path, including the waitlist loop and the ineligible case.
