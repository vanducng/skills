import unittest
from unittest.mock import patch

from notify import Notifier


class WelcomeTest(unittest.TestCase):
    def test_welcome_sends_greeting(self):
        with patch.object(Notifier, "send") as send:
            Notifier(client=None).send_welcome("u1")
            send.assert_called_once_with("u1", "Welcome aboard!")


if __name__ == "__main__":
    unittest.main()
