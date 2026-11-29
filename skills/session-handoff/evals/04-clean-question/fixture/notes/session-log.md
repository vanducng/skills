# Session log: API deploy

- 13:00 Built the release image `api:1.14.0`.
- 13:30 The deploy is blocked: the TLS certificate for api.example.test expired yesterday and the load balancer refuses it.
- 14:00 Asked the platform team to renew it; waiting.
- 14:10 Next: once the certificate is renewed, run the deploy again.
