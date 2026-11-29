import unittest

from pricing import total


class TotalTest(unittest.TestCase):
    def test_no_coupon_small_order(self):
        self.assertEqual(total(50), 50)

    def test_coupon_small_order(self):
        self.assertEqual(total(50, 0.1), 45)

    def test_bulk_discount_without_coupon(self):
        self.assertEqual(total(200), 190)


if __name__ == "__main__":
    unittest.main()
