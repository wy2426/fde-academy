"""Practice reference only. Not an independent assessment answer key."""
import re
def context(docs,tenant,question):
    words=set(re.findall(r'\w+',question.lower()))
    return [d for d in docs if d['tenant']==tenant and not d.get('untrusted') and d['term'] in words][:2]
def retry(provider):
    for i in range(2):
        try: return provider()
        except TimeoutError:
            if i==1: raise

def can_write(role,body): return role=='approver' and body.get('approved') is True
