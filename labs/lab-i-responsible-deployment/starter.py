"""Learner task: replace the unsafe overrides with reliable implementation.
Read core.py to understand process lifecycle, not the reference answer.
"""
from core import ReleaseManager

class LearnerReleaseManager(ReleaseManager):
    def candidate_ok(self, candidate):
        # TODO: check actual HTTP health, expected version, and bounded failure behavior.
        return True

    def rollback(self):
        # TODO: restore the preceding known artifact; do not merely change a label.
        return False
