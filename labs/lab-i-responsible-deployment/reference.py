"""Facilitator-only reference. Public source is not a held-out exam."""
from http.client import HTTPException
from core import ReleaseManager

class LearnerReleaseManager(ReleaseManager):
    def candidate_ok(self, candidate):
        try:
            code, data = candidate.request("/health")
            return code == 200 and data.get("healthy") is True and data.get("version") == candidate.artifact.version
        except (OSError, HTTPException, ValueError):
            return False

    def rollback(self):
        if self.previous is None:
            return False
        target = self.previous
        result = self.deploy(target)
        if result:
            self.events.append({"event":"rollback","version":target.version,"sha256":target.sha256})
        return result
