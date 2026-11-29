class Notifier:
    """Sends chat messages through an HTTP client that has post(path, payload) -> dict."""

    def __init__(self, client):
        self.client = client

    def send(self, user_id: str, text: str) -> dict:
        return self.client.post("/messages", {"to": user_id, "text": text})

    def send_welcome(self, user_id: str) -> dict:
        return self.send(user_id, "Welcome aboard!")
