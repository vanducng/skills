# Sources and licences

No code below is copied: the skill uses shape names, style values and conventions, and its scripts are
written for this skill (MIT, like the rest of the catalog). drawio-skill is vendored in this repo as its own
tracked skill (`skills/drawio-skill`).

| Source | Used for | Licence |
|---|---|---|
| AWS Architecture Icons deck, https://aws.amazon.com/architecture/icons/ | Icon size, label, group colour, arrow and numbered-callout rules | AWS icon terms: free to use in architecture diagrams |
| draw.io shape index, https://github.com/jgraph/drawio-mcp (`shape-search/search-index.json`) | Every name in `shapes.json`; fill colours and sizes; checked 2026-12-12, 99 of 99 names found | Apache-2.0 |
| draw.io AWS4 library, https://github.com/jgraph/drawio/blob/dev/src/main/webapp/js/diagramly/sidebar/Sidebar-AWS4.js | Group styles | Apache-2.0 |
| draw.io Kubernetes library, https://github.com/jgraph/drawio/blob/dev/src/main/webapp/js/diagramly/sidebar/Sidebar-Kubernetes.js | `icon2` and `prIcon` names | Apache-2.0 |
| Kubernetes icon set, https://github.com/kubernetes/community/tree/master/icons | Icon meaning per kind | Apache-2.0 |
| draw.io XML reference, https://github.com/jgraph/drawio-mcp/blob/main/shared/xml-reference.md | File structure, edge parents, edge-label children | Apache-2.0 |
| draw.io desktop CLI flags, https://github.com/jgraph/drawio-desktop/blob/dev/src/main/args.js | `-x -f png -e -b 10 -p <n>` in `export.sh`; `-p` counts from 1 since 27.0.2 | Apache-2.0 |
| awslabs deploy-on-aws plugin, https://github.com/awslabs/agent-plugins/tree/main/plugins/deploy-on-aws | Validator ideas (structure, icon stroke checks) | Apache-2.0 |
| aws-architecture-diagram-skill, https://github.com/vidanov/aws-architecture-diagram-skill | The resourceIcon versus direct-shape stroke rule | MIT |
| drawio-skill, https://github.com/Agents365-ai/drawio-skill | Several views from one model; explicit waypoints so the route is checkable; ports on the side facing the peer, spread per side; a final segment of 20 px or more for the arrowhead; labels moved off shared lines into checked space; the route lint; export, look at the PNG, fix, at most two rounds | MIT |
| C4 model, https://c4model.com/diagrams/notation and https://c4model.com/faq | View split, title and key on every diagram, split rather than crowd | CC BY 4.0 |
| arc42 section 7, https://docs.arc42.org/section-7/ | Deployment and cross-cutting views | CC BY-SA 4.0 |

To refresh the catalog after a draw.io release: download the index from the URL in `shapes.json` `_index`,
then run `python3 scripts/catalog.py verify search-index.json`; fix or drop any name it reports missing.
