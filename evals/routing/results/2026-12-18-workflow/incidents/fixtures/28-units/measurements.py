from decimal import Decimal


def micrograms(reading):
    return Decimal(reading['mass']) * {'mg': 1000, 'µg': 1}[reading['unit']]


def preview(reading):
    return f'{micrograms(reading):g} µg'
