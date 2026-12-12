# Kubernetes conventions

- Icons: draw.io's `mxgraph.kubernetes.icon2` with `prIcon=<kind>`, 50 x 48, fill `#2875E2`, white stroke
  (the community icon set, see `sources.md`). Kind names: `ing svc deploy sts ds job cronjob pod hpa cm secret
  pvc pv sa role rb c_role crb ep quota crd node ns netpol`.
- A cluster is an orange (`#ED7100`) box; a namespace is a blue dashed (`#326CE5`) box inside it. There is no
  aws4 EKS group, so the cluster is never drawn as an AWS group.
- Overview: namespaces only, with a workload count. Pods never appear on the overview.
- Workloads page, per namespace left to right: Ingress or Gateway, Service, Deployment or StatefulSet or
  DaemonSet, config, ServiceAccount, then the netpol icon. One netpol icon per namespace that has a policy,
  listing `in:` and `out:`; a blocked path is a red dashed flow (`kind: denied`).
- Traffic: inbound sources (load balancer, other namespaces) on the left, AWS services and external hosts on
  the right. Label every edge with the port.
- Identity: ServiceAccount to IAM role through Pod Identity or IRSA (say which in `via`), then the role's
  scoped grants. Humans reach the cluster through an access entry and RBAC; say both in `via`.
- Reading a cluster from manifests: Deployment, StatefulSet, DaemonSet, Job and CronJob are workloads; a
  Service's selector names its workload; an Ingress or HTTPRoute backend names the Service; a NetworkPolicy's
  `podSelector` names the protected workloads and its ingress and egress rules give `netpol.in` and `out`; a
  ServiceAccount annotation `eks.amazonaws.com/role-arn` means IRSA, a Pod Identity association lives in
  Terraform or the EKS API, not the manifest.
- Namespaces with more than about 8 objects: keep the workloads and drop config objects (cm, secret) first.
