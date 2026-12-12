# Model schema

One YAML (or JSON) file describes the system. `scripts/generate.py` reads it; the full example is
`assets/example-model.yaml`. Every `id` is unique across subnets, nodes, clusters and workloads.
Cell ids in the file are `<page>-<id>`, so a model edit gives a small diff.

## Top level

| Key | Required | Meaning |
|---|---|---|
| `system` | yes | Short system name; first part of every page title |
| `env` | no | Environment, last part of the title (`shop · network · staging`) |
| `account` | no | Account label; adds an AWS Account group between AWS Cloud and the Region |
| `region` | no | Region name shown on the Region group |
| `vpc` or `vpcs` | for the network page | `{id, cidr, azs: [..], label}`; `vpcs` is a list of these |
| `subnets` | no | `{id, kind: public or private, az, cidr, vpc, label}`; `az` must be in its VPC's `azs`, `vpc` defaults to the first |
| `nodes` | no | AWS resources, actors and external systems (below) |
| `clusters` | no | Kubernetes clusters with namespaces and workloads (below) |
| `flows` | no | Edges between nodes, workloads and clusters (below) |
| `delivery`, `observability` | no | Lanes of steps (below) |
| `identities` | no | Principal to role to resource (below) |
| `views` | no | Pages to make, in order; default all seven. A view with no content is skipped |

## nodes

`{id, type, label, note, in, tier, sg, kms, backup}`

- `type`: a key of `references/shapes.json` `types`, such as `aws.alb`, `aws.rds`, `aws.users`, `k8s.deploy`.
  An unknown type fails with the nearest names.
- `label` and `note`: the two label lines (bold name, one detail). Keep each under about 24 characters.
- `in`: where it sits on the network page: a subnet id, a VPC id (or `vpc` for the first) or `region`.
  Without `in` the node is outside AWS or global (users, Route 53, a SaaS API); the network page shows it
  only when a flow joins it to something placed.
- `tier`: overrides the type's tier. Tiers pick columns: `actor | edge | compute | data | external` on the
  overview (left to right); `network`, `security`, `ops` and `delivery` nodes stay off the overview.
- `sg`: security group name; on the network page nodes sharing it in one subnet sit in one red group.
- `kms`, `backup` (data nodes): node ids of the key and the backup vault; the data page draws
  `encrypts` and `backup` edges.

## clusters

```yaml
clusters:
  - id: eks
    label: shop-staging-01
    note: managed node groups        # second line on the overview box
    endpoint: private + public       # API endpoint access, shown on the network page
    subnets: [app-a, app-b]          # node subnets: one EKS icon per subnet on the network page
    namespaces:
      - id: orders
        workloads:
          - {id: orders-api, kind: deploy, label: orders-api, note: 3 replicas}
        netpol: {in: [storefront], out: [db, "api.example.com:443"]}
```

`kind` is a Kubernetes icon name: `ing svc deploy sts ds job cronjob pod hpa cm secret pvc pv sa role rb
c_role crb ep quota crd node ns netpol`. The workloads page orders them ingress, service, workload, config,
identity. `netpol` lists what the namespace's policy allows; it becomes one netpol icon per namespace.
Draw a blocked path as a flow with `kind: denied`.

## flows

`{from, to, label, kind, step, views}`

- `label` is required: protocol and port, or the verb (`read/write 5432`, `publish`).
- `kind`: `request` (solid, default), `async` (dashed), `control` (dotted), `denied` (red dashed).
- `step`: the numbered request path on the overview. Steps run 1..n; each needs both ends on the overview.
- `views`: limit the flow to these pages. Otherwise it appears on every page that shows both ends, except
  the network page, which shows a workload's flow only when its other end sits in a subnet or the VPC.
  A workload resolves to its namespace box on the overview and to its cluster's node icon on the network page.

## delivery and observability

```yaml
delivery:
  - lane: Application
    steps:
      - {id: pr, type: aws.git, label: Pull request}
      - {ref: ecr, via: push image}      # ref reuses a node's type and label
```

Each step after the first needs `via`, the label of the edge from the previous step. Delivery edges are
solid and numbered across lanes; observability edges are dashed and not numbered. Put Terraform in its own lane.

## identities

```yaml
identities:
  - principal: orders-sa                 # a workload (usually kind sa) or node id
    via: Pod Identity                    # how it gets the role: Pod Identity, IRSA, access entry, GitHub OIDC
    role: orders-staging
    grants: [{to: queue, action: "sqs:SendMessage"}]
  - principal: {id: admins, type: aws.users, label: Platform admins}   # inline, not on other pages
    via: access entry + RBAC admin
    role: eks-admin
    grants: [{to: eks, action: cluster admin}]
```

Each identity gives one principal to role edge (`via`) and one role to target edge per grant (`action`).
A `to` is a node or cluster id.
