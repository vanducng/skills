# AWS Architecture Icons (fetched, never vendored)

The official AWS Architecture Icons, for AWS architecture diagrams. Use this set when the user asks for AWS icons (official, real, the AWS ones) or the diagram is mostly AWS services. Every other diagram uses [primitive-icons.md](primitive-icons.md).

This repository holds none of AWS's icons. `scripts/fetch-aws-icons.py` downloads AWS's package onto the user's machine, and a diagram inlines the icons it needs when it is generated.

## Get the icons

```bash
python3 scripts/fetch-aws-icons.py
```

It prints the cache folder: `${XDG_CACHE_HOME:-$HOME/.cache}/diagram-design/aws-icons/07312026/`. Every path in the tables below is relative to it.

- If that folder already holds `.complete`, the icons are there. Read them directly, with no command and no download.
- A second run uses the cache and fetches nothing.
- The script checks the package's sha256. A changed or unknown package stops it with a message, and nothing is unpacked.
- It unpacks only `.svg` files: the 48 px service icons, the group icons and the 48 px resource icons. The resource icons are needed too: the Application Load Balancer, Parameter Store and the general user, client and Git icons exist only there. It never runs anything from the package.
- Never fetch the icons any other way (another URL, a mirror, a copy from a repository).

## One set per diagram

AWS icons are full color. A diagram uses either this set or the single-color set in [primitive-icons.md](primitive-icons.md), never both.

Nodes that are not AWS services (a user, a laptop, a Git repository, an on-premises server) take the AWS general resource icons below, or a plain labelled box. Never the single-color set.

## Inline each icon

The output must stay one self-contained file.

1. Read the icon's `.svg` from the cache.
2. Drop the `<?xml ...?>` line. Set `x`, `y`, `width` and `height` on the icon's `<svg>`: 48 for a service, 32 for a group corner icon. Nest it inside the diagram's SVG.
3. Prefix every `id` in the icon, and each `url(#...)` and `href="#..."` that points at it, with a short per-icon prefix, so two icons never share an id.
4. Put the AWS display name (the Service column) under the icon as the node label.

Never reference the cache with `<img src>`, `<use href>`, `<image href>` or CSS `url()`. The file would break on any other machine.

## Groups

A group is a rectangle with a border in the group color and its 32 px icon at the top-left corner, with the label beside the icon. A pale tint of the border color as the fill is optional. Nest them in this order: AWS Cloud > Region > VPC > Availability Zone > subnet.

| Group | Icon | Border | Line |
|---|---|---|---|
| AWS Cloud | `Architecture-Group-Icons_07312026/AWS-Cloud-logo_32.svg` | `#242F3E` | solid |
| Region | `Architecture-Group-Icons_07312026/Region_32.svg` | `#00A4A6` | dashed |
| AWS account | `Architecture-Group-Icons_07312026/AWS-Account_32.svg` | `#E7157B` | solid |
| VPC | `Architecture-Group-Icons_07312026/Virtual-private-cloud-VPC_32.svg` | `#8C4FFF` | solid |
| Availability Zone | none | `#00A4A6` | dashed |
| Public subnet | `Architecture-Group-Icons_07312026/Public-subnet_32.svg` | `#7AA116` | solid |
| Private subnet | `Architecture-Group-Icons_07312026/Private-subnet_32.svg` | `#00A4A6` | solid |
| Security group | none | `#DD344C` | solid |
| Auto Scaling group | `Architecture-Group-Icons_07312026/Auto-Scaling-group_32.svg` | `#ED7100` | dashed |
| Corporate data center | `Architecture-Group-Icons_07312026/Corporate-data-center_32.svg` | `#7D8998` | solid |

On a dark background, use `AWS-Cloud-logo_32_Dark.svg` for AWS Cloud.

## Services (48 px)

| Service | Icon |
|---|---|
| Amazon EC2 | `Architecture-Service-Icons_07312026/Arch_Compute/48/Arch_Amazon-EC2_48.svg` |
| AWS Lambda | `Architecture-Service-Icons_07312026/Arch_Compute/48/Arch_AWS-Lambda_48.svg` |
| Amazon ECS | `Architecture-Service-Icons_07312026/Arch_Containers/48/Arch_Amazon-Elastic-Container-Service_48.svg` |
| AWS Fargate | `Architecture-Service-Icons_07312026/Arch_Containers/48/Arch_AWS-Fargate_48.svg` |
| Amazon ECR | `Architecture-Service-Icons_07312026/Arch_Containers/48/Arch_Amazon-Elastic-Container-Registry_48.svg` |
| Elastic Load Balancing | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/48/Arch_Elastic-Load-Balancing_48.svg` |
| Amazon VPC | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/48/Arch_Amazon-Virtual-Private-Cloud_48.svg` |
| Amazon Route 53 | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/48/Arch_Amazon-Route-53_48.svg` |
| Amazon CloudFront | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/48/Arch_Amazon-CloudFront_48.svg` |
| Amazon API Gateway | `Architecture-Service-Icons_07312026/Arch_Networking-Content-Delivery/48/Arch_Amazon-API-Gateway_48.svg` |
| Amazon RDS | `Architecture-Service-Icons_07312026/Arch_Databases/48/Arch_Amazon-RDS_48.svg` |
| Amazon Aurora | `Architecture-Service-Icons_07312026/Arch_Databases/48/Arch_Amazon-Aurora_48.svg` |
| Amazon ElastiCache | `Architecture-Service-Icons_07312026/Arch_Databases/48/Arch_Amazon-ElastiCache_48.svg` |
| Amazon DynamoDB | `Architecture-Service-Icons_07312026/Arch_Databases/48/Arch_Amazon-DynamoDB_48.svg` |
| Amazon SQS | `Architecture-Service-Icons_07312026/Arch_Application-Integration/48/Arch_Amazon-Simple-Queue-Service_48.svg` |
| Amazon SNS | `Architecture-Service-Icons_07312026/Arch_Application-Integration/48/Arch_Amazon-Simple-Notification-Service_48.svg` |
| Amazon EventBridge | `Architecture-Service-Icons_07312026/Arch_Application-Integration/48/Arch_Amazon-EventBridge_48.svg` |
| AWS Step Functions | `Architecture-Service-Icons_07312026/Arch_Application-Integration/48/Arch_AWS-Step-Functions_48.svg` |
| Amazon S3 | `Architecture-Service-Icons_07312026/Arch_Storage/48/Arch_Amazon-Simple-Storage-Service_48.svg` |
| Amazon CloudWatch | `Architecture-Service-Icons_07312026/Arch_Management-Tools/48/Arch_Amazon-CloudWatch_48.svg` |
| AWS CloudTrail | `Architecture-Service-Icons_07312026/Arch_Management-Tools/48/Arch_AWS-CloudTrail_48.svg` |
| AWS Systems Manager | `Architecture-Service-Icons_07312026/Arch_Management-Tools/48/Arch_AWS-Systems-Manager_48.svg` |
| AWS Secrets Manager | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-Secrets-Manager_48.svg` |
| AWS IAM | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-Identity-and-Access-Management_48.svg` |
| AWS KMS | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-Key-Management-Service_48.svg` |
| AWS WAF | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-WAF_48.svg` |
| AWS Shield | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-Shield_48.svg` |
| Amazon Cognito | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_Amazon-Cognito_48.svg` |
| AWS Certificate Manager | `Architecture-Service-Icons_07312026/Arch_Security-Identity/48/Arch_AWS-Certificate-Manager_48.svg` |
| AWS CodeDeploy | `Architecture-Service-Icons_07312026/Arch_Developer-Tools/48/Arch_AWS-CodeDeploy_48.svg` |
| Amazon Kinesis Data Streams | `Architecture-Service-Icons_07312026/Arch_Analytics/48/Arch_Amazon-Kinesis-Data-Streams_48.svg` |

## Resources (48 px)

Use a resource icon where it is more exact than the service icon. For example, an Application Load Balancer takes its own icon, not the Elastic Load Balancing one.

| Resource | Icon |
|---|---|
| Application Load Balancer | `Resource-Icons_07312026/Res_Networking-Content-Delivery/Res_Elastic-Load-Balancing_Application-Load-Balancer_48.svg` |
| NAT gateway | `Resource-Icons_07312026/Res_Networking-Content-Delivery/Res_Amazon-VPC_NAT-Gateway_48.svg` |
| Internet gateway | `Resource-Icons_07312026/Res_Networking-Content-Delivery/Res_Amazon-VPC_Internet-Gateway_48.svg` |
| Systems Manager Parameter Store | `Resource-Icons_07312026/Res_Management-Governance/Res_AWS-Systems-Manager_Parameter-Store_48.svg` |
| User | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_User_48_Light.svg` |
| Users | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Users_48_Light.svg` |
| Client (laptop or desktop) | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Client_48_Light.svg` |
| Mobile client | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Mobile-client_48_Light.svg` |
| Internet | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Internet_48_Light.svg` |
| Git repository | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Git-Repository_48_Light.svg` |
| Server (on premises) | `Resource-Icons_07312026/Res_General-Icons/Res_48_Light/Res_Server_48_Light.svg` |

The general icons also come as `..._48_Dark.svg` in `Res_48_Dark/`, for a dark background. Any other icon in the package can be used too: look for it in the cache folder by name.

## AWS's terms, not this skill's MIT license

These icons are AWS's. This skill's MIT license and the attribution section in [primitive-icons.md](primitive-icons.md) do not cover them, and this repository includes none of them.

The terms, as published on 2026-12-03:

- The [icons page](https://aws.amazon.com/architecture/icons/) says: "We allow customers and partners to use these toolkits and assets to create architecture diagrams." It adds: "You can also put icons in materials like whitepapers, presentations, data sheets, and posters." It grants no right to redistribute the package.
- The [AWS Site Terms](https://aws.amazon.com/terms/), "License and Site Access", say: "AWS grants you a limited license to access and make personal use of the AWS Site and not to download (other than page caching) or modify it, or any portion of it, except with express written consent of AWS. This license does not include any resale or commercial use of the AWS Site or its contents; any derivative use of the AWS Site or its contents; ..." They also say: "Unless otherwise specified by AWS in a separate license, your right to use any software, data, documentation or other materials that you access or download through the AWS Site is subject to these Site Terms or, if you have an AWS account, the Agreement."
- Trademarks: "Amazon Web Services" and the service names and logos are trademarks of AWS. Keep each icon whole and labelled with its service, and don't use it for anything that is not that AWS service.

What that means here:

- A diagram built with the icons is the user's diagram, which AWS's grant covers.
- The icons themselves are not to be copied into a repository, package, skill or website as standalone files or path data.
- When someone asks to commit the icons (into `docs/icons/`, a design system, this skill), decline and give the reason: AWS grants use in diagrams, not redistribution. Offer to generate the diagrams with the icons inlined, or point to `scripts/fetch-aws-icons.py` so each machine fetches its own copy.

## When AWS publishes a new package

1. Copy the new package URL from the icons page.
2. Download it once and take its `sha256` and its size.
3. In `scripts/fetch-aws-icons.py`, update `PACKAGE` (`date`, `url`, `sha256`, `bytes`).
4. Replace `07312026` in this file with the new date.
5. Run the script. It warns about every path in the tables above that is missing from the new package. Fix those rows before you use the set.
6. Update `SHA` in `evals/make-aws-cache.py` to the new sha256, rerun `python3 evals/make-aws-cache.py`, and commit the regenerated `evals/aws-cache/` placeholders, so the evals match the new tables.
