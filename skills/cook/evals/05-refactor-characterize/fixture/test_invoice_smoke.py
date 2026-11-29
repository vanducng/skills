import unittest

import invoice


class SmokeTest(unittest.TestCase):
    def test_module_imports(self):
        self.assertTrue(callable(invoice.total))


if __name__ == "__main__":
    unittest.main()
