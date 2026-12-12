---
name: architecture-diagrams
description: "Draws AWS and Kubernetes architecture as one editable multi-page draw.io file from a small YAML model: overview (C4 container), network and zoning (VPC, AZs, subnets with CIDRs, security groups), data, Kubernetes workloads (inbound and outbound traffic, network policies), deployment and GitOps flow, observability, and identity (IAM, Pod Identity, RBAC). The agent writes the model; scripts generate the XML with verified aws4 and kubernetes shapes and routed edges, validate it (nesting, overlap, shape names, edge routes, labels, arrow sides), export every page to PNG and SVG with the draw.io CLI, and the agent looks at each PNG before handing it over. Use when the user says 'draw the AWS architecture', 'drawio diagram of our cluster', 'network diagram for the VPC', 'k8s workload diagram', 'architecture diagram in draw.io', 'diagram our EKS platform' or 'update the .drawio from this Terraform'. Not for HTML or SVG diagrams, sequence charts or non-cloud visuals (diagram-design) or ASCII sketches (text-diagram)."
license: MIT
metadata:
  version: "0.2.0"
---

# architecture-diagrams

You write a model; the scripts write the draw.io XML. Never hand-write or hand-patch `mxCell` XML: hand-made
files get wrong shape names (icons render as blank boxes), overlapping boxes and subnets outside their VPC,
and none of that shows until someone opens the file.

Scripts live in this skill's `scripts/` (python3 stdlib; PyYAML for YAML models, else write JSON).

## Workflow

1. **Collect facts, do not invent them.** Read what exists: Terraform (`aws_vpc`, `aws_subnet`, `aws_eks_cluster`,
   `aws_db_instance`, `aws_lb`, IAM roles, Pod Identity associations), Kubernetes manifests or Helm values,
   CI and GitOps config, or the user's description. Every CIDR, port and name in the model comes from a source;
   if a fact is missing, leave it out and list it in your reply.
2. **Write the model** next to the sources (default `docs/architecture/<system>.yaml`), following
   `references/model-schema.md`; start from `assets/example-model.yaml`. Types come from
   `references/shapes.json` `types` only.
3. **Generate:** `python3 scripts/generate.py <model> -o docs/architecture/<system>.drawio`. A model error names
   the bad id or type; fix the model, never the output.
4. **Verify:** `bash scripts/verify.sh <file>.drawio`. It runs `validate.py` (exit 1 on any error), then
   exports every page to `<file>-<page>.svg` and `.png` with the draw.io desktop CLI. Exit 3 means the CLI is
   missing: install it with the user's OK (macOS `brew install --cask drawio`, else
   https://github.com/jgraph/drawio-desktop/releases) or hand over saying the diagram is unverified.
   Fix findings in the model (split a crowded page, move a node, shorten a label), regenerate, verify again.
5. **Look at every PNG** verify printed, with your image reader, before anyone uses the diagram. Check that
   each arrow starts at its source and points into its target, no line runs through a box, a title, an icon
   label or another line, and every label and badge is readable. If a page looks wrong while the validator
   passes, fix the model or the scripts, never the XML. Two look-and-fix rounds, then report what is left.
6. **Reply** with the file path, the pages made, pages skipped for lack of content, the facts you could
   not find, and whether verify passed and the PNGs were checked.

## Rules

- **One file, one page per view,** named by view id. Pages appear only when the model has content for them;
  do not pad a model to make a page. Use `views:` to limit pages when the user asks for one view
  ("network diagram for the VPC" is `views: [overview, network]` or just `[network]`).
- **Every CIDR on the network page.** Each subnet sits in its AZ inside its VPC; NAT per AZ when the source
  has one per AZ.
- **Every flow has a label** (protocol and port, or the verb) and a kind: request solid, async dashed,
  control dotted, denied red dashed. The overview's request path is numbered with `step` 1..n.
- **One netpol icon per namespace with a policy;** a blocked path is a `denied` flow, not prose.
- **Identity says how:** `via` names the mechanism (Pod Identity, IRSA, access entry + RBAC, GitHub OIDC).
- **20 icons a page.** Over that, the workloads page splits per namespace; elsewhere trim detail into `note`.
- **Shape names only from the catalog.** To add one, verify it first with
  `python3 scripts/catalog.py verify <search-index.json>` (see `references/sources.md`), then add it to
  `shapes.json`.
- **Routes are computed, not drawn.** Every edge leaves and enters through a side facing the other end,
  with pinned ports and waypoints that keep clear of every box, title band and icon label, 16 px from
  parallel edges; labels and step badges go where they cover nothing. Never add waypoints by hand: a
  hand-edited edge fails `E_ROUTE` or the route checks. A route error means the page is too crowded.
- **Edits:** change the model and regenerate. Ids are stable (`<page>-<model id>`), so diffs stay small.
  If someone hand-edited the `.drawio`, say regeneration replaces their edits before you run it.

## References

- `references/model-schema.md`: every key, with examples.
- `references/views.md`: what each page must and must not show.
- `references/aws-icons.md`: icon sizes, group colours and nesting, arrows, numbered callouts.
- `references/kubernetes.md`: cluster and namespace boxes, reading manifests into the model.
- `references/sources.md`: sources, licences, refreshing the shape catalog.

For an HTML or SVG rendering of one of these views, hand off to diagram-design.
