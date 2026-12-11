"""Minimalny klient API Eurostatu (JSON-stat 2.0), tylko biblioteka standardowa."""
import itertools
import json
import time
import urllib.parse
import urllib.request

BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"


def fetch(dataset, **params):
    """Pobiera zbiór i zwraca (meta, rekordy), gdzie rekordy to dict {krotka_wymiarów: wartość}.

    Parametry o wartościach-listach są powtarzane (geo=PL&geo=DE...).
    """
    query = [("format", "JSON"), ("lang", "EN")]
    for key, val in params.items():
        for v in (val if isinstance(val, (list, tuple)) else [val]):
            query.append((key, str(v)))
    url = BASE + dataset + "?" + urllib.parse.urlencode(query)
    last_err = None
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=180) as resp:
                doc = json.load(resp)
            break
        except Exception as err:  # sieć bywa kapryśna
            last_err = err
            time.sleep(2 ** attempt)
    else:
        raise RuntimeError(f"Nie udało się pobrać {dataset}: {last_err}")

    ids = doc["id"]
    sizes = doc["size"]
    cats = [doc["dimension"][k]["category"]["index"] for k in ids]
    values = doc.get("value", {})
    records = {}
    for combo in itertools.product(*[list(c.keys()) for c in cats]):
        pos = 0
        for c, s, code in zip(cats, sizes, combo):
            pos = pos * s + c[code]
        v = values.get(str(pos))
        if v is not None:
            records[combo] = v
    meta = {
        "dataset": dataset,
        "label": doc.get("label"),
        "updated": doc.get("updated"),
        "dims": ids,
        "labels": {k: doc["dimension"][k]["category"].get("label", {}) for k in ids},
    }
    return meta, records
