def total(subtotal: float, coupon: float = 0.0) -> float:
    """Order total after the coupon (a fraction: 0.1 is 10%) and the bulk discount (5% on orders over 100)."""
    price = subtotal * (1 - coupon)
    if subtotal > 100:
        price = price * 0.95
        if coupon:
            price = price * (1 - coupon)
    return round(price, 2)
