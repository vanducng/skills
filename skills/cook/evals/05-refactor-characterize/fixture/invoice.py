def total(lines, member=False):
    """lines: list of (unit_price, qty). Returns the amount due, rounded to cents."""
    t = 0
    for l in lines:
        if l[1] > 0:
            if l[1] >= 10:
                t = t + l[0] * l[1] * 0.95
            else:
                t = t + l[0] * l[1]
    if member:
        if t > 50:
            t = t - 5
    t = t * 1.08
    return int(t * 100) / 100
