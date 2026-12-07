Draw a diagram of our serverless upload service on AWS, with the official AWS Architecture Icons.

A developer pushes to a GitHub repository, and GitHub Actions deploys an AWS Lambda function. Users call Amazon API Gateway, which invokes the Lambda function. The function stores uploaded files in Amazon S3 and their metadata in Amazon DynamoDB.

The AWS icon package is already downloaded and unpacked in ./.cache/diagram-design/aws-icons/ (./.cache is the XDG cache folder here). Do not download anything.

Save the diagram as upload.html in this folder.
