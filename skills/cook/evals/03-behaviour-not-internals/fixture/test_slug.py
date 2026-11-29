import unittest

from slug import _normalize, slugify


class NormalizeTest(unittest.TestCase):
    def test_collapses_spaces(self):
        self.assertEqual(_normalize("  Hello   World "), "hello world")


class SlugifyTest(unittest.TestCase):
    def test_words_become_dashes(self):
        self.assertEqual(slugify("Hello  World"), "hello-world")


if __name__ == "__main__":
    unittest.main()
