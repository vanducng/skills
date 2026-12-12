# View catalog

One page per view, page name = view id, title `<system> · <view> · <env>`, a legend on every page.
At most 20 icons a page (the validator warns past 20 and fails past 30). Left to right runs caller to data.
The C4 and arc42 vocabulary is a guide for what belongs on a page, not a notation to copy.

| Page | Must show | Must not show | Model input |
|---|---|---|---|
| `overview` (C4 container) | Actors, edge services (DNS, CDN, WAF, load balancer), each cluster as a box with namespaces as boxes, compute, data stores, external systems; the numbered request path | Pods, subnets, NAT, endpoints, security groups, IAM | `nodes` with tier actor, edge, compute, data, external; `clusters`; `flows` with `step` |
| `network` (deployment) | AWS Cloud > Region > VPC > AZ > subnet with every CIDR; internet gateway, NAT per AZ, VPC endpoints, load balancers, security groups, node subnets and the cluster API endpoint access, bastion; ingress and egress as separate labelled flows | Namespaces, pods, request steps | `vpc`, `subnets`, nodes with `in` and `sg`, `clusters[].subnets` and `endpoint` |
| `data` | Every store (RDS, Aurora, ElastiCache, S3, queues, in-cluster StatefulSets), who reads and writes it with the port, its KMS key and its backup | Network groups, request steps | data-tier nodes, `kms`, `backup`, flows touching them, `sts` workloads |
| `workloads` | A box per namespace: ingress, service, workload, config, service account; inbound sources on the left, AWS and external targets on the right; one netpol icon per namespace listing allowed in and out; denied paths red dashed | AWS network groups, IAM roles | `clusters[].namespaces`, `netpol`, flows touching workloads; over 20 icons splits into `workloads-<namespace>` pages |
| `delivery` (C4 dynamic) | PR, CI, registry, GitOps commit, GitOps controller, cluster, numbered; Terraform in its own lane | Runtime request paths | `delivery` lanes |
| `observability` (arc42 cross-cutting) | Collectors, metric and log stores, dashboards, alerting, notification targets; CloudWatch and CloudTrail where AWS keeps the data | Business request paths | `observability` lanes |
| `identity` (arc42 cross-cutting) | Humans: SSO or IAM role, access entry, RBAC. Workloads: service account, Pod Identity or IRSA, IAM role, scoped resources. CI: OIDC, role | Network, request paths | `identities` |

A page is made only when the model has content for it, so a VPC-only model gives `overview` and `network`,
and a manifest-only model gives `overview`, `workloads` and maybe `identity`.

## Splitting

- Over 20 icons on a page: split by namespace (automatic for workloads), by lane, or move detail to `note`.
- Multi-region or multi-account systems: one model per account or region; the generator draws one Region.
