"""Learner workspace. Replace the deliberately incomplete policies."""
def context(docs,tenant,question):
    # TODO LAB-F/H: tenant isolation, relevance, untrusted input and context cap.
    return docs[:1]
def retry(provider):
    # TODO LAB-E: bounded transient retry, safe escalation.
    return provider()
def can_write(role,body):
    # TODO LAB-D/H: enforce approver role AND explicit approval.
    return False
