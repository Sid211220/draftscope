# Investigating unchanged revisions

The 191-word bakery example in this folder is a new fictional reproduction. It has four paragraphs, 17 sentences and three monetary amounts. We do not have the earlier user's four model replies. The reproduction shows how the same symptom can occur.

## How the earlier editor returned the original

The original decision rules changed zero sentences. Plain English and Light edit found no matches either. Cost check requires six specific financial statements in sequence, and a valid reconciliation. The sample does not contain them. Northline replay handles one example and used the decision rules on this case. The discussion feature appends a question and preserves the source.

The browser model previously used the same decision rules whenever its proposal failed a check. It returned only the total number of skipped passages. Repeating that deterministic operation could therefore return the same source again. A detector score has no role in choosing the output.

## Sentence review in version 2.3

The initial 4B and 9B paragraph runs rejected all four proposed paragraphs and returned the same local fallback. Rejecting an entire paragraph could discard good edits along with the sentence that failed. The larger editors now request one rewrite per sentence. The app shows the reason when it keeps a sentence or uses a rule instead.

In the 9B sentence test the model changed seven sentences, local rules changed three and seven remained intact. The result had 189 words and preserved all three amounts in order. The browser 4B sentence path has automated checks but has no equivalent end-to-end result here. The optional 14B, 27B and 35B models were not tested.

| Tester | Original | 9B revision | Interpretation |
| --- | ---: | ---: | --- |
| ZeroGPT | 100% | 100% | No change |
| Copyleaks | 100% | 100% | No change |
| Sapling | 99.7% | 99.3% | Down 0.4 percentage points |
| Scribbr | 31% | 31% | Unverified display |

The same 9B approach also produced revisions of a repair shop, library and hotel report. Both ZeroGPT and Copyleaks showed 100% on every original and revision. Scribbr always displayed 31% even as the word count changed, so those readings remain unverified. Other services without a complete pair provide no evidence about reduction. All four cases are development data. These results predate an additional check for reversed cause and effect. They do not measure reliability or predict a Turnitin score.

The [development log](development-23.csv) lists individual readings by case, version, text fingerprint and tester. The original is labelled `base`, and the 9B sentence revision is `v23`. Earlier versions of the same bakery example are separate edits of one report. No student reports or model files are included.

## Reproduction in version 2.2

Select **Bakery sample**, choose the mode and press **Rewrite text**. Open **Review passages** for the result on each line. To inspect model decisions, select **Neural rewrite** in a WebGPU browser. The model may require a download. The revision and check results can be saved with **Download both**. The review records reasons and selected differences. The app does not save rejected paragraphs.

- Decision memo and Plain English each changed nine eligible sentences. Light edit changed five. All three amounts were retained in order.
- During development a browser run of Qwen2.5-0.5B-Instruct rejected all four proposals. The qualification check triggered on all four, key-term retention on three, and the number and length checks on one. All four received local edits.
- A second run with shorter copyediting instructions and a repetition penalty of 1.03 accepted a small wording change in the first paragraph. The second repeated its input. The remaining two failed checks for qualifications, term retention, length and an incomplete ending. The last three used local edits. The result had 189 words, the same three amounts and 71% of the original four-word sequences.
- These are two browser observations. Model results can vary across devices. The review checks are heuristic. A rejected proposal may be acceptable and an accepted change may alter meaning. These tests measure actual wording changes, with no inference about authorship or external scores.

## Automated checks

Run node research/check-revision.cjs. It exercises both the earlier and current rules, additional business examples, protected material and simulated model replies. It does not download the neural model. Run node research/check-frequency.cjs for the study counts and threshold checks.
