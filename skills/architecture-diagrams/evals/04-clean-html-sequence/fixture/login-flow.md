# Login flow

1. The browser posts the email and password to the web app.
2. The web app asks the auth service to check them.
3. The auth service reads the user row from the database.
4. The auth service returns a signed session token.
5. The web app sets the session cookie and redirects to the dashboard.
