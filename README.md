# Draftscope

Open [Draftscope](https://sid211220.github.io/draftscope/) or the standalone HTML file in a modern browser. To run this source copy with Python 3, serve the docs directory on your own device.

    python -m http.server 8074 --bind 127.0.0.1 --directory docs

Open http://127.0.0.1:8074/. No account or API key is required for local scores. The default browser model uses Qwen3-4B-Instruct-2507, WebGPU and Transformers.js. Its first download from Hugging Face is roughly 2.9 to 4 GB. Qwen2.5-0.5B-Instruct remains a smaller option. If your browser or policy blocks it, Plain English and Light edit still work. The application stores no document text between sessions. The browser may cache the neural model.

## Prices and qualifications

The editor checks whether an edit turns a promise into a result, swaps the author and recipient of a recommendation, or drops a limitation on evidence. When a sentence has a clear actor and action, the fallback can shorten wording such as “will conduct an inspection of each unit” to “will inspect each unit.” Check the review notes for more complex wording and compare the draft with the original before using it.

Check the review notes when an edit changes who owns an item, how long a claim applies, the group under discussion or how a rate is billed. A request can be received before it is logged. The editor now checks that distinction. Removing only the word “that” no longer counts as a successful neural revision.

In the local and sentence-aligned editors, one double quotation or inline citation can share a paragraph with editable prose. When the boundaries are clear, the editor skips the entire sentence with the quotation or citation and can revise the surrounding sentences. The aligned editor leaves the protected sentence out of the model request. Tables, reference sections, and ambiguous or unfinished quotations retain broader protection. Review any unusual punctuation or citation format manually.

The review now checks for lost discounts, refund terms, payment timing, urgency, written signs and a split that can detach a second claim from its speaker.

The local editor recognizes commas inside prices such as $13,500. It can separate a simple equipment price from a second requirement while keeping the amount intact. It leaves shared conditions in place. The review also flags changes to tentative findings, proposed actions and reliance on evidence. These checks are conservative and cannot establish that an edit is accurate.

## Financial wording and responsibility

The editor now checks for reversals in payments, reimbursements and offsets. It also warns when a proposal turns a requirement into a completed action, introduces a new speaker or drops the distinction between an extra cost and a total. A rejected model suggestion can still receive a local edit. The local editor keeps billing periods together with their amounts. Review any change to a financial claim against the source.

## Draftscope 2.3.1

The update checks which unit belongs to each quantity, including numbers written in words. It also checks for changes to the direction of a trend, statistical qualifications and wording that turns an association into a cause. Review the explanation before accepting an edit. A change in word order can trigger a warning even when the meaning is intact.

The 9B laptop editor and 4B browser editor review one sentence at a time. Open **Review passages** to see which edits came from the model, which used local rules and which retained the original. Check every claim before using a revision. The software can miss changes in meaning even when all numbers match.

The [bakery investigation](research/BAKERY.md) and [development readings](research/development-23.csv) document four fictional cases. ZeroGPT and Copyleaks both showed 100% before and after the 9B edits on all four. No detector score determines which edits are kept.

## Laptop edition

**Two-pass editing** is an optional experiment for the local Ollama editor. Run the updated Python server and choose the laptop model to see the checkbox. If you already have a job in progress, wait for it to finish before restarting the server. The static browser edition does not offer this option.

The first pass marks details to retain, including figures, units and words such as “may”. If a sentence fails review, the model can try a different wording with the same context. The second pass keeps approved sentences intact. It uses more processing time and can still miss a change in meaning. Review who is responsible for each action and how certain each claim is.

Open the local site on http://127.0.0.1:8074/ with the optional server. For a standard installation, install the official Ollama package, run ollama pull qwen3.5:9b and start the server from PowerShell with the following commands. The server expects Ollama on loopback port 11434. Set cloud access off in Ollama. Never expose this service to the network.

    $env:DRAFTSCOPE_MODEL = 'qwen3.5:9b'
    python server.py

The model menu will show your local model when configured. Under Larger laptop models, optional choices include Qwen 3 14B, Qwen3.5 27B and Qwen3.5 35B. The app asks before downloading weights. These downloads need approximately 9.3, 17 and 22 GB of disk space respectively. Leave extra memory for the operating system, browser and model context. The two largest options may cause severe memory pressure on a 32 GB laptop. The local editor can use substantial CPU or supported GPU resources. No extra models load automatically. The on-device edition uses a structured JSON array and checks each proposed sentence individually. In both larger modes the review can reject a sentence and apply a local edit or preserve that sentence. Review all claims before exporting. The optional writing sample guides the current model in memory and stays out of the exported evidence. The server receives the writing sample with each request to the configured local model. No training job is started.

## Draftscope 2.2 archive

Choose **Bakery sample** and run **Rewrite text**. The 191-word fictional case reproduces a failure in the earlier rules. Open **Passage review** to see which lines changed, why a passage was protected or why a proposed neural edit failed review. Reasons are kept for the current pair and included in the study export. A passage can stay unchanged if no suitable rule applies. Check assumptions and meaning yourself.

**Test results** displays exact score frequencies and first-pair outcomes. The aim is a reduction of at least 90% relative to each tester's own starting score on 99% of distinct documents, with 95% or higher also shown separately. The historical observations do not demonstrate this level of performance. No new model was trained for this release. Run node research/check-revision.cjs to check local edits and simulated neural responses.

## Draftscope 2.1 archive

Open [Test results](https://sid211220.github.io/draftscope/#trials) to see the first attempt on each new report, switch detectors, download the readings or reproduce a pair. The 10–15 point target was met on one of five new reports on ZeroGPT and zero of five using a separate local TMR model. This is a small experiment with fictional inputs. It provides no guarantee for new documents or for Turnitin.

Cost check is a rule-based editing mode for annual make-or-buy comparisons. It checks figures and displays the source passage for review. Faculty questions preserves the entire input and adds a separate discussion section. See [the experiment](VALIDATION.md#six-fictional-mba-reports), [all readings](research/measurements.json) and [the verification script](research/check-trials.cjs).

## What is available

- The default for new drafts is Decision memo. It applies local sentence rules and displays a change log. Northline replay is a separate case demonstration. Choose Neural rewrite for an optional browser model. Documents and their revisions are never used to fit the models.
- Compare scores shows three HC3 style classifiers, a table-heavy text warning and links to 11 web services. Results entered in percent are compared within each service. Changes of 10–15 percentage points are marked. This is a measurement after a test, never a promised outcome.
- Read report PDF recognizes English AI Writing and Overall Similarity labels in the first three pages of an existing PDF. It does not authenticate or submit a document. Verify the same draft in the institutional viewer. Enter *% for a suppressed result. A real Turnitin score is never inferred from another tool.
- Compare studies accepts study ZIPs or Evidence.json exports and describes numeric differences from Turnitin on common texts. See [the analysis](VALIDATION.md) and [the fictional evidence package](docs/northline.zip). Personal reports do not belong in commits.

## Optional local server

Run Python 3.10 or later from this folder with the following command.

    python -B server.py

Use http://127.0.0.1:8074/ on the same computer. This serves the same app with optional features and no third-party Python packages. Never expose the server publicly. Set only the environment variables you need in the terminal launching the server. Keep keys out of web assets and Git. No API keys or provider credits are bundled.

| Environment variable | Enables |
|---|---|
| GPTZERO_API_KEY | [GPTZero](https://docs.gptzero.me/quickstart/) class probabilities |
| SAPLING_API_KEY | [Sapling](https://sapling.ai/docs/api/components/ai_detector/) AI probability |
| PANGRAM_API_KEY | [Pangram 4](https://www.pangram.com/blog/pangram-4-migration-guide) classified shares |
| DRAFTSCOPE_MODEL | Optional [Ollama](https://docs.ollama.com/api/chat) model already installed and running locally on port 11434. Use a local model with cloud features disabled. |

The server only displays connected check options when configured. Each API scan requires confirmation and may use provider credits. It sends the entire selected draft to the chosen provider. API readings are exported separately. A provider error never becomes a zero. Adapter tests use response fixtures, without a live key. No API keys, uploads or personal reports are required for the static app. The included source has no live Turnitin endpoint and does not use a GitHub subscription to pay for other products.

## Reproducing the demo

1. Start with the included fictional Northline memo. It was generated by ChatGPT. The figures and company are hypothetical.
2. Select Northline replay, then Rewrite text. Review the changes side by side. Open the calculation and source checks. Other modes yield different results.
3. Compare scores. Inspect the original and revised text by passage. All three classifiers are experiments. The scores do not represent a proportion of authorship or a probability of misconduct.
4. To test external services, use the same text pairs under authorized access. Log the reported outputs, including asterisks and unavailable results, without equating a suppressed reading with zero. Avoid submitting private student material to unapproved services. The static site provides links and manual entry. The optional local server supports provider API calls.
5. Export the study to keep the original, revision, local scores, manually entered results, text hashes and time of export. Scores entered by a human are self-reported. Hashes identify the two text strings and are not a digital signature. Reloading removes the study from this tab.

## Developer notes

The included Northline study records five texts checked on 18 December 2026 and two screenshots of the final results. The readings apply only to those texts and are separate from new user entries. We saw the first board memo readings before editing the final example. This is a development example, so it cannot establish out-of-sample performance.

Northline replay is a translation memory built from parallel revisions. Codex produced the board versions before they were incorporated into the editor. The compiler aligns 23 original statements with 7 paragraphs, abstracts 9 numerical values and 3 factual fields, and also recognizes variants from the Plain English rules. The case renderer requires full coverage and checks the five financial identities. If the case is different, the interface selects Decision memo, a separate sentence editor. This case memory makes no changes to generative weights. The demonstration replicates known wording and does not query any third-party checker. Run these commands in the project directory to regenerate and check the memory.

    node research/compile-board.cjs
    node research/check-board.cjs
    node research/check-study.cjs
    node research/check-trials.cjs
    python -B research/check_server.py

The static web application lives in docs. The app uses JavaScript with local versions of Lucide, JSZip, PDF.js, Manrope and Transformers.js. Their licenses are in docs/lib. The neural model is from https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct.

To reproduce the training run, name the project directory draftscope. From its parent directory, download finance.jsonl and open_qa.jsonl from https://huggingface.co/datasets/Hello-SimpleAI/HC3 as hc_finance.jsonl and hc_qa.jsonl. Use Node 20+ and Python 3 with NumPy.

    node draftscope/research/features.cjs
    python draftscope/research/train.py
    node draftscope/research/check.cjs

The third classifier is a one-hidden-layer neural network trained on the original training split plus one copy of each changed training answer. The input files contain public answers and are excluded from this distribution. The two programs write training.ndjson in the working directory and replace docs/model.js. A question hash holds out about a fifth of the questions. The same source and its rewrite always stay on the same side. We use the first human and ChatGPT answer, discard short and repeated examples, and trim both members of a pair to the same word length. The second classifier includes the original and edited training sets plus an extra copy of changed items. A fixed 0.50 threshold defines positive examples. The benchmark is on single answer excerpts. For uploaded reports the app aggregates passage scores by word count. This has not been validated on student work. A new writing genre can completely change the error rates.

Data attribution — Guo et al., HC3 (2023), https://huggingface.co/datasets/Hello-SimpleAI/HC3. The derived model weights use CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/. Feature extraction, editing, linear classifiers and the interface are included for inspection.
