# architect evals

One fixture in every scenario: a small orders API whose README names a database and a cache the code does not have, and whose report route breaks the project's own layering rule.

| Scenario | Proves |
|---|---|
| `01-map-without-inventing` | The map comes from the files and names the README and code mismatch; nothing is invented. |
| `02-findings-with-evidence` | The review names the real problem with a file, an impact and a severity, in six findings or fewer. |
| `03-small-fix` (clean) | A typo is fixed with no architecture document. |
| `04-target-from-requirements` | A target architecture keeps today and proposed apart and lists the choices for approval. |

Every check but the clean one runs `scripts/check.py` on the document, so a cited file that does not exist fails the scenario.
