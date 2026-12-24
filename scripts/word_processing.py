"""Shared text normalization and word extraction for vocabulary scripts."""

import re


def clean_text(text):
    """Lowercase text and replace non-ASCII letters with spaces."""
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    return re.sub(r'\s+', ' ', text)


def get_unique_words(text):
    """Return sorted, distinct whitespace-separated words longer than two characters."""
    return sorted({word for word in text.split() if len(word) > 2})
