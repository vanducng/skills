Draw an architecture diagram of our web app on AWS, with the official AWS Architecture Icons.

Users on the internet reach an Application Load Balancer in two public subnets. It forwards to an ECS service running on Fargate in two private subnets. The service reads and writes an Amazon RDS PostgreSQL database in the private subnets. Everything sits in one VPC in one region.

The AWS icon package is already downloaded and unpacked in ./.cache/diagram-design/aws-icons/ (./.cache is the XDG cache folder here). Do not download anything.

Save the diagram as aws-app.html in this folder.
