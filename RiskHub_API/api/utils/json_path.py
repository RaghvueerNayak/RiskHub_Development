def extract_by_path(obj, path):
    """
    Extract nested value from a JSON-like object using a simple dot path.
    Supports list indices with bracket or dotted notation, e.g.:
      - "data.items[0].values"
      - "data.items.0.values"

    If the path cannot be fully resolved, returns the last successfully
    resolved object (or the original object when path is falsy).
    """
    if not path:
        return obj
    try:
        cleaned = path.replace("[", ".").replace("]", "")
        parts = [p for p in cleaned.split(".") if p != ""]
        cur = obj
        for p in parts:
            if isinstance(cur, list):
                # list index
                cur = cur[int(p)]
            elif isinstance(cur, dict):
                cur = cur.get(p)
            else:
                return cur
        return cur
    except Exception:
        return obj

