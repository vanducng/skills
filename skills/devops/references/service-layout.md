# Service layout on Kubernetes

How to group, name, size and expose services in a GitOps repository. Settle these points before writing manifests; most are cheap on day one and need a restart or a cutover later. A repository's own conventions win over this page.

## 1. Own namespace or a shared one

| Case | Namespace |
| --- | --- |
| One repo, one service | its own, the service's short name |
| Several services from one repo, one team, that may see each other's secrets | one shared by the group |
| A job or service with access the others must not have (audit storage, prod data, broad cloud role) | its own |

A namespace is a trust line, not a folder: whoever can create a pod in it can use every Secret and ServiceAccount there. Group services for shared trust, not for tidiness. Leave the company or team prefix off namespaces; every name in the cluster would carry it.

## 2. Names follow the scope in which they must be unique

| Scope | Pattern | Example |
| --- | --- | --- |
| Inside the namespace | `<service>`, `<service>-<thing>` | `catalog`, `catalog-env` |
| Across the cluster (Flux or Argo CD entries, alert rules, dashboards) | `<namespace>-<service>` | `storefront-catalog` |
| Outside the cluster (images, cloud roles, target groups) | `<org>-<namespace>-<service>` | `acme-storefront-catalog` |

Check length limits before settling a cloud pattern; an AWS target group name stops at 32 characters.

In a shared namespace, two entries that both ship a `NetworkPolicy` called `allow-dns` overwrite each other. Start each such name with the service's name (`catalog-allow-dns`), and select only that service's pods.

## 3. Folders follow the owner, namespaces follow access

A helper that belongs to one service (a log export, a cache warmer) lives in that service's folder, even when it runs in its own namespace. Two traps:

- A `namespace:` field in a parent `kustomization.yaml` rewrites the namespace of everything it includes. Give the nested helper its own Flux `Kustomization` or Argo CD `Application` on its own path.
- Renaming a GitOps entry deletes the old one's objects (Flux with `prune: true`, Argo CD with the resources finalizer) or leaves them running unmanaged. To move files without touching what runs, keep object names, the namespace and the entry's name, change only its path, and do it in one commit. Render before and after (`kustomize build` and `diff -r`): only the path may differ.

## 4. Name a component by what it serves

`api` for programs, `web` for pages people open, `worker` for a queue. Do not copy the word from the image's start command. Use the same word in the file name, in `app.kubernetes.io/component` and as the container name.

Renaming one on a running Deployment rolls its pods once. Before that, search patches, alerts, log queries and dashboards for the old container name. Leave the Deployment's `spec.selector` alone: it is immutable. If it includes the component label, keep the old value or plan to recreate the Deployment. If a Service, network policy or budget selects on the component label, first take the label out of that selector (keep labels that still match only this service) and sync, then rename. Changed together, the selector stops matching the pods that still run.

## 5. Replicas follow the cost of an outage

| The service | Setup |
| --- | --- |
| Others depend on it, or it takes outside calls | two or more, with an HPA, a PodDisruptionBudget and a zone spread |
| Internal reading or testing, a short gap is fine | `replicas: 1`, with no HPA, budget or spread |

- One replica still deploys without a gap with `maxSurge: 1` and `maxUnavailable: 0`, given a readiness probe, a `preStop` delay and a graceful shutdown (with `terminationGracePeriodSeconds` longer than both together), and, behind an AWS load balancer with IP targets, the controller's pod readiness gate. A node drain does make a gap.
- A budget of `minAvailable: 1` on one replica blocks every node drain.
- With an HPA, set its `minReplicas: 2` (the default is 1) and leave `replicas` out of the Deployment, also when you start from the sample in [kubernetes.md](kubernetes.md), or each sync fights the autoscaler. Taking it out of a live Deployment can drop it to one pod for a moment, so do that at a quiet time.
- When removing an HPA, set `replicas` in the same change: otherwise the count stays where the autoscaler left it.

## 6. Internal unless someone outside calls it

Put staff pages behind an internal load balancer. Keep public hostnames for outside callers, and give callbacks and APIs their own (`hooks.`, `api.`), so that a page can go private without breaking them.

Moving a public service inside:

1. Read the load balancer's access logs for its real callers. Your own uptime checks and internet scanners often make up most of the traffic.
2. Find automation that calls the public address. A hosted CI runner cannot reach an internal one, so a post-deploy check fails. Change or move those checks before step 4.
3. Add the internal route, then test it over the VPN, sign-in redirects included.
4. Switch DNS.
5. Remove the public route after a quiet period, as a separate, approved change.
