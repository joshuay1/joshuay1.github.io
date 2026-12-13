---
layout: page
title: "Open Book Apertus"
permalink: /ai-oversight-thesis/
description: "What do AI developers need to record so that independent auditors can verify claims about a model release?"
nav: false
---

<div class="thesis-intro" markdown="1">
<p class="thesis-eyebrow">ETH Zurich · MIT</p>

**We’re hiring two paid research assistants** to join the Apertus team at ETH Zurich for six months, starting in December 2026 or January 2027.

I’m coordinating Open Book Apertus and will supervise both students together with [Prof. Michiel Bakker](https://miba.dev/) at MIT.

[Read the full role description](https://ischlag.github.io/student-roles/open-book-apertus/) · [Apply now →](https://docs.google.com/forms/d/e/1FAIpQLSfbVi_vPLeCG8JbFCP6kyUVp8Z-vhy6kRThZw4ZrMPBIcaPVQ/viewform)

</div>

## Can we trace a reported result back to the right model?

Imagine a technical report says a model passed a safety evaluation. You find the score in an experiment log, but the team trained several versions of the model that week. **How do you know which version they tested, and whether it was the one they released?**

[Apertus](https://www.apertus-ai.org/) is an open language model developed by ETH Zurich, EPFL and the Swiss National Supercomputing Centre (CSCS). Even in an open project, the evidence behind a single result can be scattered across GitHub issues, experiment trackers, cluster logs and meeting notes. With Open Book Apertus, we’re studying how to connect those records so that people and AI agents can reconstruct what happened.

## What you’ll work on

Both students will work on two closely related problems.

**Documenting model development.** You’ll work with Apertus engineers to agree on how to record training runs, checkpoints, evaluations and key decisions. You’ll build a searchable knowledge base and give coding agents instructions for capturing these records as part of everyday engineering work.

**Auditing release claims.** You’ll build an AI agent with read-only access to the records. Given a claim in a technical report, it should point a human reviewer to the supporting evidence and flag gaps or conflicting records. We’ll test it first on synthetic records with deliberately introduced errors, then on real Apertus records.

We’ll also use the same records to update a draft technical report each week. That gives us a practical way to spot missing evidence while the work is still fresh.

## Who should apply?

We’re looking for enrolled **MSc students** with strong software engineering skills, experience building workflows with AI agents and a basic understanding of how large language models are developed. You’ll work closely with engineers across Apertus, so clear communication matters.

The **ETH AI Center** pays the standard ETH research assistant rate. Expect **30 to 41 hours per week between semesters** and **up to 15 hours per week during the semester**.

[Apply for a research assistant position →](https://docs.google.com/forms/d/e/1FAIpQLSfbVi_vPLeCG8JbFCP6kyUVp8Z-vhy6kRThZw4ZrMPBIcaPVQ/viewform)

## Other ways to get involved

I’m also interested in how independent auditors can check developers’ commitments when sensitive records have to stay inside a lab. This connects to the broader questions raised by [Pacing the Frontier](https://www.pacingthefrontier.com/).

Interested in a **master’s thesis** on Open Book Apertus? I’m especially keen to hear from students at **MIT or ETH Zurich**, and I welcome enquiries from students at other universities too. We can discuss how supervision would work with your programme.

To discuss a thesis, a research collaboration or support for this work, [email me](mailto:joshyang@mit.edu?cc=bakker%40mit.edu&subject=Open%20Book%20Apertus) and copy [Michiel](mailto:bakker@mit.edu).

<p class="thesis-context-date">Updated 13 December 2026.</p>
<p class="thesis-back-link"><a href="{{ '/' | relative_url }}">← Back to Josh’s homepage</a></p>
