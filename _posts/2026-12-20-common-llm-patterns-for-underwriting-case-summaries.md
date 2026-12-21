---
title: "Common LLM Patterns for Underwriting Case Summaries"
date: 2026-12-20
pillar: document-intelligence
format: essay
featured: true
excerpt: "What I learned building underwriting case summaries with LLMs, from a single prompt and RAG to full-case extraction and a proposal for adaptive routing."
header:
  og_image: "/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/00-underwriting-journey.jpg"
recommended:
  - "/posts/2026-07-22-stop-evaluating-summary/"
---

In my recent work on underwriting AI, one use case I've spent time on is building a case summary from a stack of documents. A summary here means finding evidence for a set of fields, such as medical history, lab results, and medications. I wanted to share how we worked through this problem because the usual LLM approaches ran into some limits once we needed to cover the whole case.

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/00-underwriting-journey.jpg" alt="The path from a single prompt to RAG, full-case extraction, and proposed adaptive routing." width="1086" height="1448">

## One case, one delivery

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/01-one-run.webp?v=2" alt="The underwriter reviews the structured summary after the generation run is complete." width="1086" height="1448" loading="lazy" decoding="async">

In a chat, someone can ask a follow-up question if the answer misses something. In this workflow, the underwriter sees the summary after the run is done. Their feedback comes too late to fix that run. We could take a bit longer to generate the summary, so it was worth spending more time getting the first result right.

## We started with one prompt

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/02-one-prompt.webp?v=2" alt="A small case fits in one prompt. Longer documents and more fields push a larger case past the context limit." width="1086" height="1448" loading="lazy" decoding="async">

We put the whole case and the list of fields into one prompt. It was a good way to get a first version working. As the documents got longer and the list of fields grew, we started running out of room in the context window. That led us to try RAG.

## RAG gave us less to read

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/03-rag-retrieval-miss.webp?v=2" alt="In this example, the chunk containing HbA1c is indexed but falls below the retrieval cutoff." width="1086" height="1448" loading="lazy" decoding="async">

With retrieval-augmented generation (RAG), we sent the model only the top matches for each field. Each request got smaller. If the retriever missed a passage, though, the model never saw it. In the example, the HbA1c result is in D3b, just below the cutoff. The model could fill in other fields and still miss that result.

## We now split the work and read the whole case

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/04-exhaustive-extraction.webp?v=2" alt="Five document chunks crossed with three field groups produce fifteen extraction tasks, followed by merging and deduplication." width="1086" height="1448" loading="lazy" decoding="async">

We split long documents into chunks and group related fields. We run each chunk against each field group, then merge the findings and remove duplicates. This gives every chunk a chance to contribute.

In the example, five chunks and three field groups give us 15 tasks. Running them in parallel can shorten the wait. Each task still uses tokens. That got me thinking about whether we could skip some of those pairs and still find the evidence we need.

## I'd start narrow and expand when needed

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/05-adaptive-routing.webp?v=2" alt="A search starts with the lab report, then expands to a scanned packet filed as Other and finds the HbA1c result." width="1086" height="1448" loading="lazy" decoding="async">

A router could start with the most likely documents for each field group. For HbA1c, that might mean looking at lab reports first. Document classification can get the type wrong, though. In this example, the scanned packet with the result was tagged **Other**.

I'd have an agent check what came back and widen the search if the evidence was missing or unclear. Here, it would start with D2, expand to D3, and find the result in D3b. It could leave D1 unread for this field.

## Learning from past cases

<img class="full-bleed" src="/assets/images/posts/common-llm-patterns-for-underwriting-case-summaries/06-learning-from-cases.webp?v=2" alt="Past corrections inform draft review, while annotated search traces inform routing for future cases." width="1086" height="1448" loading="lazy" decoding="async">

I'd also like to use past cases in two ways. A review agent could look up past corrections in a knowledge base while checking a new draft against its source documents. Annotated search traces could show where the evidence for each field actually came from. Simple rules or statistics from those traces could help the router choose a better place to start.
