# Interpreting Draftscope results

Draftscope 2.0 is a teaching and editing tool. It has no access to Turnitin's private model. An existing AI Writing PDF can be read locally. This does not submit anything, verify its origin or provide a new scan.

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
