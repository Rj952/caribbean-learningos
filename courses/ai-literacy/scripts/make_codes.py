#!/usr/bin/env python3
"""Make a fresh set of eight check-in codes for a new cohort.

Prints the codes (keep them private: give each one to participants only at
that check-in) and the matching hashes to paste into
assets/js/course-data.js -> checkpointHashes. Only the hashes go in the repo.
"""
import hashlib
import secrets

WORDS = ["TIDE", "REEF", "HARBOUR", "COMPASS", "BEACON", "CURRENT", "ANCHOR", "SUNRISE"]
print("PRIVATE CODES (do not commit):")
hashes = {}
for i, w in enumerate(WORDS, 1):
    code = f"{w}-{secrets.randbelow(9000) + 1000}"
    hashes[i] = hashlib.sha256(("alpl:" + code).encode()).hexdigest()
    opens = f"Week {i + 1}" if i < 8 else "the completion record"
    print(f"  Check-in {i}: {code}   (opens {opens})")
print("\nPaste into course-data.js:\n  checkpointHashes: {")
print(",\n".join(f'    {i}: "{h}"' for i, h in hashes.items()))
print("  },")
