# Bookshop platform (staging)

Account: bookshop-staging, region eu-west-1.

## Network
- VPC `bookshop` 10.40.0.0/16 across eu-west-1a and eu-west-1b.
- Public subnets: pub-a 10.40.0.0/24 (eu-west-1a), pub-b 10.40.1.0/24 (eu-west-1b). One NAT gateway in pub-a, internet gateway on the VPC.
- Private app subnets: app-a 10.40.16.0/20 (eu-west-1a), app-b 10.40.32.0/20 (eu-west-1b). EKS nodes live here.
- Private data subnets: db-a 10.40.64.0/24 (eu-west-1a), db-b 10.40.65.0/24 (eu-west-1b).
- Public ALB in pub-a/pub-b, security group alb-sg allows 443 from anywhere.

## Request path
Readers resolve books.example.org in Route 53, hit the ALB on HTTPS 443, the ALB forwards to the `catalog` ingress (HTTP 8080), the catalog web Deployment calls the `checkout` API over HTTP 8081, and checkout writes orders to RDS PostgreSQL (5432) in db-a.

## Cluster
EKS cluster `bookshop-staging`, private + public endpoint.
- namespace `catalog`: Ingress catalog, Service catalog-web, Deployment catalog-web (2 replicas), ServiceAccount catalog-web. NetworkPolicy allows in from the ALB only, out to checkout and Redis.
- namespace `checkout`: Service checkout-api, Deployment checkout-api, ServiceAccount checkout-api. NetworkPolicy allows in from catalog only, out to RDS and S3. Calls from catalog-web straight to RDS are denied.
- ElastiCache Redis (6379) in db-b, read by catalog-web.
- S3 bucket bookshop-covers, read by catalog-web, written by checkout-api.

## Delivery
Pull request on GitHub, GitHub Actions builds on merge, pushes the image to ECR, commits the new tag to the gitops repo, Flux pulls the gitops repo and applies it to the cluster. Terraform changes go PR, plan, apply on merge.

## Identity
- catalog-web ServiceAccount uses Pod Identity, role catalog-web-staging, s3:GetObject on bookshop-covers.
- checkout-api ServiceAccount uses Pod Identity, role checkout-api-staging, s3:PutObject on bookshop-covers and rds-db:connect on the database.
- GitHub Actions uses GitHub OIDC to assume ci-push, which can push to ECR.
