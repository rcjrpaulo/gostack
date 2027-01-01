# Guide: planning a change

The result of this guide is a short plan that the person in charge approves before any code exists. Do not write the implementation here.

## Steps

1. Read all of `AGENTS.md` and, using the table at the top, the `docs/agents/` files related to the request.
2. Locate what the request touches in the code: who calls it, what it calls, which tests describe the current behavior.
3. Separate what you **confirmed in the code** from what you are **assuming**. An assumption that changes the plan becomes a question.
4. Look for something that already exists before proposing something new (function, component, class, test fixture).

## Plan format

- **Goal:** one or two sentences.
- **Out of scope:** what someone might expect and will not be done.
- **Changes by layer:** file, what changes and why, in execution order.
- **Tests:** success, error and edge scenarios, and at which level (unit, integration, end to end).
- **Risks:** public contract, data already stored, publishing, compatibility.
- **Open questions:** if there are any, the plan is not ready for approval yet.

The size follows the change: replacing a text does not need every section. If the request requires a structure the project does not have yet, say so plainly: the approver decides.
