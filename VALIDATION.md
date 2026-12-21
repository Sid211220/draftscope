# Interpreting Draftscope results

## Control comparison

Would an AI score of zero establish human authorship? Local Neural gave an exact zero to 51 of 100 human-labelled finance answers and to all three new AI-generated business reports. TMR flagged all 20 historical letter openings as AI under the study threshold. The controls measure errors on original texts. They supply no evidence of score reduction after editing.

| Local scorer | Human finance answers flagged / 100 | ChatGPT finance answers missed / 100 | 1902 excerpts flagged / 20 | New AI reports missed / 3 |
|---|---:|---:|---:|---:|
| Baseline | 5 | 1 | 0 | 3 |
| Revision-aware | 5 | 1 | 0 | 3 |
| Neural | 4 | 0 | 0 | 3 |
| TMR | 23 | 0 | 20 | 0 |

We fixed the sample and cutoff before scoring. A flag means an index of at least 50. This illustrative cutoff has no disciplinary significance. Each scorer read the same 223 texts once. The three related models report integer indices. TMR uses a continuous index averaged across token windows. These results cannot be used to infer a Turnitin score.

We selected 100 questions from [HC3 finance](https://huggingface.co/datasets/Hello-SimpleAI/HC3) by hash from the held-out question split, excluding the earlier benchmark and duplicate texts. Both first answers had at least 120 words and the longer answer had at most 1.25 times the shorter answer's word count. We relied on the dataset labels. The three local style models trained on the same dataset family. They had 5,252 original training samples in equal classes and 1,366 held-out samples. The revision-aware and neural models also saw transformations of training samples. TMR training overlap is unknown.

Sentence length varied more in the human-labelled answer for 73 questions and in the ChatGPT answer for 27. This pattern overlaps across groups. Each historical passage was the opening of a different letter from [George Horace Lorimer’s 1902 book](https://www.gutenberg.org/ebooks/21959) through the first paragraph ending at or after 300 words. These are 20 passages from one author. The three fictional business reports were produced separately by an OpenAI assistant outside the Qwen workflow. Neither set represents contemporary student writing.

## Editor development

The pretrained Qwen editor has received no weight updates in these runs. Local inference uses the installed model with editing instructions and review rules. No upload is used to train it. An edited AI draft retains its AI origin.

The revised editor flagged 10 of 10 deliberately flawed sentence changes, up from 7. Both versions accepted all 7 accurate alternatives. Six constrained edits about pending actions now pass, up from zero. Reproduce the examples with `node research/check-evidence.cjs`. They were used to develop the rules.

On the three new fictional reports in Decision memo mode, the old fallback made no edits. The new version rephrased one sentence in each of two reports and left the third unchanged. Review of both edits found the pending actions still pending. The three local style scores stayed identical on every report. These examples are development material and cannot count toward a fresh validation cohort.

## Direct verbs and limits on claims

Review of two flagged passages in the fourth study identified a switch in the apparent source of a recommendation and a promise presented as an achieved result. The live editor now checks those patterns. The study continues with its frozen editor and retains the affected passages in the results.

On 12 artificial examples of direct verbs and cost descriptions, the new fallback matched all 12 expected revisions. It left 12 comparison sentences unchanged and raised the intended warnings on 10 deliberately flawed edits. Run `node research/check-actions.cjs` to repeat the checks. These examples were used during development.

Replaying the same saved Qwen responses on four earlier fictional examples produced 17 edited sentences in both the previous and updated versions. These results do not establish improved detector scores or a general rate of meaning preservation. Model weights were unchanged.

## Third full study and review of the next editor

The third frozen editor changed wording in every one of 100 new fictional reports. It accepted 807 model edits and 166 rule-based edits across 1,722 eligible sentences. Of the model edits, 333 came from the second pass. The other 749 eligible sentences stayed unchanged.

Each of four local scorers recorded **0 of 100** at both the 90% and 95% relative reduction thresholds. Median reductions were 15.59% for Local Baseline, 19.09% for Local Neural, 9.09% for Local Revision-aware and 0.07% for TMR. A different group of reports was used for each study. Direct comparisons between medians cannot isolate the effect of an editor change. No Turnitin scores were available.

All 100 pairs passed the automated number and citation check. Two of the first seven review notes recorded meaning failures, including the loss of a discount qualifier and a split attribution. Some notes cover only the flagged passages. The other 93 reports had no manual review at this checkpoint. These observations cannot establish a general failure rate.

For development, four additional fictional examples gave the previous editor and candidate editors the same 32 sentences. Each example contained one quotation or citation. The previous editor protected entire paragraphs and changed 11 sentences. The next editor protected the four individual sentences and changed 20. In a subsequent comparison, stronger checks reduced that count to 17, including 11 model edits. The team kept the original prompt order because it preserved clearer wording in the reviewed cases. Development responses were reused across compatible configurations. These were editing tests without detector feedback. The next study uses fresh reports.

## Editing around quotations and citations

After reviewing two reports in the fourth study, we added checks for missing trade-offs, comparative terms, cost restrictions and risk qualifiers. These changes apply to the live editor. The fourth study still uses its frozen version and records the original failures. These added checks require fresh evaluation.

Eight synthetic paragraphs placed the same two editable sentences around eight different quotations and citations. With a simulated model returning the input, the previous editor changed zero of the 16 surrounding sentences. The updated local fallback changed all 16. Both editors kept all eight protected passages intact. A second simulated callback checked which sentences reached generation. It received only the surrounding prose. Run `node research/check-inline.cjs` to check the current behavior.

On four preexisting development reports, replaying saved proposals with the first version of this change produced 30 wording changes in 55 eligible sentences, including 15 of 17 on the bakery example. These checks measure editing behavior on known examples. They provide no fresh estimate of model performance, detector results or accuracy of meaning. The third study used its original frozen editor.

## Second full study and later development work

All four local scorers evaluated one first revision for each of 100 distinct fictional reports. None recorded a reduction of 90% or more. Median relative reductions were 20.87% for Local Baseline, 28.17% for Local Neural, 18.47% for Local Revision-aware and 0.05% for TMR. The scores have different scales. No score here estimates Turnitin.

The same Qwen3.5 9B model generated and edited the reports. Automated figure and citation checks passed on all 100 pairs. Reading the first four pairs revealed two meaning errors, including a reversed financial relationship and an omitted incremental staffing requirement. These four reviews cannot establish the failure rate for the full set. The study retained both failures.

Subsequent development compared four editing prompt combinations on four separate fictional examples. The original two-pass prompts with updated review and local rules changed 30 of 55 sentences, including 21 model edits and 9 local edits. The other combinations changed 29, 26 and 26. The bakery count reached 15 of 17. This comparison measured wording changes only. The new release requires its own evaluation on unseen reports.

## Financial relationships and local wording

On 30 additional development controls, the earlier review rules caught 2 of 18 deliberately flawed changes. The new rules caught 18 of 18. Both accepted all 12 valid edits. The controls include payments, offsets, forecasts and responsibility. They helped refine the rules, so they cannot establish the error rate on unseen reports. Complex sentences and unfamiliar wording still need review.

Using the same stored model proposals across four fictional cases, this editor changed 28 of 55 sentences, including 21 model edits and 7 local edits. The previous total was 25. The bakery count rose from 12 to 13 of 17. All three additional edits came from local rules. This comparison involved no new model training or detector readings. The second 100-report evaluation used its original frozen editor. Its scores do not measure this update.

## Experimental two-pass laptop editor

We compared saved Qwen3.5 9B proposals on four fictional reports. The earlier editor changed 22 of 55 sentences. Asking the model to preserve a list of key details changed 20. Using that approach first and allowing one standard fallback for rejected edits changed 25, including 21 model edits and four local edits. On the bakery case, the total rose from 10 to 12 of 17 sentences. The model weights stayed the same.

These are development counts. They measure wording changes only. In the first fresh report, 14 of 20 sentences changed and ZeroGPT and Copyleaks each returned 100% for both versions. One pair cannot establish a success rate. Neither service establishes how Turnitin would score the document.

## Version 2.3.1 editing checks

The [sentence tests](research/check-fidelity.cjs) contain 20 deliberately flawed revisions and 10 acceptable ones. The 2.3 release flagged 10 of the flawed revisions. Version 2.3.1 flagged all 20. Both accepted the 10 valid examples. These examples were designed during development and measure specific rules. Performance on unseen writing remains unknown.

Replaying the same saved 9B proposals for the four fictional development cases changed 22 of 55 sentences, compared with 21 before. The bakery stayed at 10 of 17. The repair shop and library each gained one changed sentence. The hotel lost one change when the reviewer rejected stronger causal language. The model weights did not change. These replays supplied no additional detector readings. The ongoing validation uses the earlier frozen editor and retains its original failures.

## Version 2.3 development checks

The [9B editing test](research/BAKERY.md) covers four fictional reports. The [separate log](research/development-23.csv) contains the development observations, including multiple versions of one report. Scribbr readings are unverified. A missing result is never a zero. The archive below predates these cases. The 100-report evaluation uses fresh inputs and a frozen editor. A score reduction alone cannot confirm that a revision retained the original meaning.

## Reading the frequency chart in 2.2

The public log includes synthetic case reports, the Northline evidence archive and 100 HC3 finance pairs. A repeat is a new check on the same input by the same tester. An unchanged benchmark answer reuses its cached score. The second copy of each Northline local baseline is treated as reuse because the exports do not establish a separate check. Reused values appear separately and never count as new readings. Exports of the same events and stale results do not add observations.

The first eligible alternate for each document is paired with its original for that tester. The reduction is (original − alternate) / original. A zero original is ineligible. No-op benchmark revisions count as unsuccessful. Rechecks and later attempts cannot increase the first-pair rate. The table includes development cases, so this is descriptive and cannot measure out-of-sample reliability. Local indices and service percentages have different meanings. The archive documents the earlier editor and its former target.

## Archived editor

Draftscope 2.1 is a teaching and editing tool. It has no access to Turnitin's private model. An existing AI Writing PDF can be read locally. This does not submit anything, verify its origin or provide a new scan.

## Six fictional MBA reports

The target was a decrease of 10–15 percentage points inclusive on the same detector. A result of 84% after 100% falls outside that interval. All cases in this experiment were generated with AI. The test measures score movement. It cannot estimate how often human work would be falsely flagged or whether a student wrote a particular report.

| Report | Role | ZeroGPT before → after | Drop in points | TMR before → after |
|---|---|---:|---:|---:|
| Harbour, laundry | Development | 100 → 85.7 | 14.3 | 98.579 → 98.519 |
| Ember, printing | First attempt | 100 → 88.5 | 11.5 | 98.414 → 98.430 |
| Meridian, packaging | First attempt | 100 → 62.8 | 37.2 | 98.459 → 98.425 |
| Cedar, fleet | First attempt | 100 → 49.8 | 50.2 | 98.378 → 98.231 |
| Larch, calibration | First attempt | 100 → 83.7 | 16.3 | 98.386 → 98.361 |
| Willow, credit terms | First attempt | 100 → 100 | 0 | 98.502 → 98.494 |

ZeroGPT reached the target on **one of five** fresh cases. Four of those five matched Cost check, giving one hit among four eligible cases. Willow used Decision memo. The TMR test produced **zero of five** in range. The inputs share a generator and several have similar structures. They form a small convenience sample. These findings do not support 99% reliability or a conversion to Turnitin. We had no Turnitin readings for these pairs.

### What changed

The [ZeroGPT](https://www.zerogpt.com/) figures are transcribed historical web readings for complete text inputs. The ledger records logging times in UTC. We excluded two requests after errors left stale results on screen. The Larch request succeeded on retry and counts once. A text hash lets readers verify the input. The hash cannot authenticate the provider's reading or guarantee a later result.

The first case was used to compare 42 revisions before freezing the selected cost note, including the revision selected on attempt 42. The note takes six consecutive statements, checks the arithmetic and moves the figures into a first-person cost discussion. The implementation checks that every numeric token occurs the same number of times. Relocation can change context. On Ember, for example, the note omits the explicit link between leasing, staffing and fixed costs in the source paragraph. A precise match on numbers cannot verify that every claim survived. A change in score alone does not demonstrate that the new prose is better or more human.

For each new case, the first revision counts even when the reading moved too far or stayed unchanged. A later set of six trials each on Cedar and Meridian produced zero in range. Another comparison on the first four cases added faculty questions with the entire original text preserved. Three ZeroGPT results remained at 100% and Harbour reached 96.7%. We changed wording, sentence order, register and length together in the cost note. The data cannot identify the detector's internal rules or isolate any one cause.

### Independent model and transfer check

We ran the [quantized TMR classifier](https://huggingface.co/onnx-community/tmr-ai-text-detector-ONNX/tree/b9aa251e5bcda7e429fcc936767d921435945b60) locally. TMR is distinct from the three style classifiers in the editor. Our custom full-text measure computes the class-1 softmax percentage on successive windows of up to 510 content tokens, then weights the results by token count. These are experimental scores. They differ in definition from provider percentages. The largest absolute movement among the five new pairs was under 0.15 points.

A separate [100-answer test](research/benchmark.json) used public ChatGPT answers from [HC3 finance](https://huggingface.co/datasets/Hello-SimpleAI/HC3). We selected the first 100 distinct eligible answers in order of question hash from the held-out bucket with at least 150 words. We made no assumption about TMR's training overlap. None met the six-sentence rule. Decision memo altered 29. The other 71 stayed unchanged. Zero of the 29 changed answers, and therefore zero of all 100, reached the target on TMR. These answers test transfer to another format. They are excluded from the five MBA cases.

### Reproduce the inputs

Run `node research/check-trials.cjs` from the repository root. It regenerates every tested input in memory, checks the [ledger](research/measurements.json), the numerical entries, the TMR weighting, the benchmark totals and the displayed data. No detector is contacted. The optional flag `--export empty_folder` writes the 16 fictional texts used with TMR to an existing empty directory. The application also offers local replay of each primary pair.

For an independent local run, install NumPy, ONNX Runtime and Hugging Face tokenizers. In a separate folder called `tmr`, save `onnx/model_quantized.onnx` as `tmr.onnx` and `tokenizer.json` under its original name from the linked revision. The script checks both file hashes. Pass the text file paths to `python -B research/tmr.py`. For the public-answer test, pass HC3 finance JSONL to `node research/blind.cjs`, save standard output as UTF-8 NDJSON and run `python -B research/benchmark.py heldout.ndjson new-results.json tmr`. Keep datasets, models, credentials and personal material outside public files.

### Practical faculty check

Ask for the source of the volume forecast and the items included in fixed costs. Have the writer derive the break-even volume and explain the recommendation under lower demand. Compare the reasoning with drafts, source notes and calculation history. Offer an equivalent written check if needed. A score is a reason to look at the evidence, never a finding of misconduct.



## A known AI-origin memo

Five Northline texts were checked using the public web interfaces on 18 December 2026. The case and companies are fictional. Readings are transcriptions. The evidence archive contains the tested texts, calculation checks and screenshots of both final readings.

| Draft | ZeroGPT AI | Pangram 4.1 AI | Turnitin |
|---|---:|---:|---|
| Original | 100% | 100% | Untested |
| Plain English | 100% | 100% | Untested |
| Earlier neural mode | 100% | 100% | Untested |
| First Codex board draft | 0% | 55% | Untested |
| Final Codex board draft | 0% | 0% | Untested |

The baseline memo reasons from forecasts. The two board drafts begin with the same shopper hypothetical and the same discussion of the survey. The later draft moves the question of transferred orders forward and recasts a sequence of cost statements as a working calculation. It has five question marks compared with two in the first board draft. Both retained about 1% of the original's four-word sequences, with punctuation and case counted, compared with 66% for the Plain English edit.

This is a useful disagreement. The two board versions have similar text overlap with the source. One service gave the same reading on both, while the other changed by 55 points. Edits were bundled, the first result was visible before the second draft was written, and the proprietary classifiers were not inspected. This experiment cannot tell which change caused a reading or predict one on another document. A human classification does not change the recorded origin.

Northline replay uses an aligned example. It was compiled after the text was tested. Its output is a reproduction check. The general Decision memo editor does not call that memory and does not train on uploads. The browser generation model is pretrained. The experimental local detectors, including the 20-unit neural network, were trained separately on HC3 English answers, with a held-out split by question. The original held-out set contains 683 AI answers and 683 human answers.

| Local detector | AI answers missed | Human answers flagged |
|---|---:|---:|
| Baseline | 37 | 35 |
| Revision-aware | 36 | 36 |
| Neural | 34 | 33 |

The answers are short and length matched. In the app, longer drafts are segmented and scores are averaged by word count. This is a different task. The local style indices can be near zero on generated business prose. Accuracy on the held-out answers does not demonstrate accuracy for reports, table-heavy documents, multilingual writers, newer systems or edited material.

## Evaluating a possible substitute

1. Obtain an authorized AI Writing result for each exact text, separate from the similarity reading. Confirm the content and version. Follow institutional policies on external processing and repository retention.
2. Keep a stable plain-text copy. Log file differences, missing sections, truncation, dates and versions. The export hashes identify the text in the editor only. Exclude partial tests from full-text comparisons.
3. Record a suppressed result as *%. Current Turnitin guidance puts it between 1% and 19%. Never count it as zero or assign it a midpoint. An exact change requires numerical results on both inputs.
4. Under Compare scores, select exported studies to compare each service against Turnitin on the same numerical pairs. Duplicate text hashes count once and contradictory readings are excluded. A small absolute gap on a limited sample cannot establish equivalent meaning. Suppression can bias the remaining set toward higher scores.
5. Reserve unseen reports and writers for the final evaluation. Include verified human, generated and mixed-origin work. Report both missed cases and false flags. A match with Turnitin does not establish true authorship. For faculty decisions, trace sources and drafts, check a calculation and ask for an explanation of a changed assumption.

See the [AI Writing guide](https://guides.turnitin.com/hc/en-us/articles/22774058814093-Using-the-AI-Writing-Report) and [report indicators](https://guides.turnitin.com/hc/en-us/articles/28457596598925-How-to-access-the-AI-Writing-Report). A [comparison of four tools](https://open-publishing.org/journals/index.php/jalt/article/view/5448) illustrates differences across editing conditions. Its results cannot be used to convert detector percentages for a new MBA report.
