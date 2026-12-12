#!/usr/bin/env python3
"""Pobiera dane o finansach publicznych z Eurostatu i zapisuje data/eurostat.json.

Uruchomienie (z katalogu repozytorium):
    python3 scripts/fetch_data.py

Źródła (Eurostat, sektor instytucji rządowych i samorządowych S13, ESA 2010):
  gov_10a_exp   – wydatki wg funkcji (COFOG), mln waluty krajowej
  gov_10a_main  – dochody i wydatki ogółem, wynik, struktura dochodów;
                  dla Polski także podsektory (S1311, S1313, S1314)
  gov_10a_taxag – szczegóły podatków (PIT, CIT, akcyza)
  gov_10dd_edpt1 – dług publiczny (% PKB)
  nama_10_gdp   – PKB w cenach bieżących (waluta krajowa i EUR)
  nama_10_pe    – ludność (rachunki narodowe)
  prc_ppp_ind   – parytety siły nabywczej (PPS) dla PKB
Strony dziedzinowe:
  gov_10a_exp   – wydatki w funkcjach według rodzaju (ESA) i, dla Polski, podsektorów
  hlth_sha11_hf – wydatki na zdrowie według schematu finansowania (SHA 2011)
  env_ac_tax    – podatki ekologiczne
  demo_pjanind  – wskaźnik obciążenia demograficznego (65+ / 15–64)
  educ_uoe_fine09 – publiczne wydatki na ucznia według poziomu kształcenia
"""
import datetime
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from eurostat import fetch  # noqa: E402

GEOS = ["PL", "DE", "FR", "IT", "ES", "NL", "SE", "FI", "CZ", "SK", "HU", "RO",
        "LT", "LV", "EE", "EU27_2020"]
SINCE = "2010"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "eurostat.json")

# Strony dziedzinowe: obronność, środowisko, zdrowie, edukacja, ochrona socjalna
DOMAIN_FUNCS = ["GF02", "GF05", "GF07", "GF09", "GF10"]
ECO_ITEMS = ["TE", "D1", "P2_D29_D5_D8", "D3", "D4", "D62", "D632", "D7", "D9", "OP5ANP"]
EDU_LEVELS = ["ED02-8", "ED02", "ED1_2", "ED3_4", "ED5-8"]
SINCE_DOMAIN = "2014"

MAIN_ITEMS = ["TR", "TE", "B9", "D2REC", "D211REC", "D5REC", "D51A_C1REC", "D51B_C2REC",
              "D61REC", "D91REC", "D4REC", "P11_P12_P131", "D7REC", "D9REC", "D39REC",
              "D41PAY"]


def nested_set(store, keys, value):
    for k in keys[:-1]:
        store = store.setdefault(k, {})
    store[keys[-1]] = value


def main():
    meta_all = {}

    # --- PKB (waluta krajowa i EUR) ---
    m, r = fetch("nama_10_gdp", geo=GEOS, unit=["CP_MNAC", "CP_MEUR"], na_item="B1GQ",
                 sinceTimePeriod=SINCE)
    meta_all["nama_10_gdp"] = m["updated"]
    gdp = {}
    for (freq, unit, item, geo, year), v in r.items():
        idx = 0 if unit == "CP_MNAC" else 1
        gdp.setdefault(geo, {}).setdefault(year, [None, None])[idx] = v
    for geo in gdp:  # dla UE-27 waluta "krajowa" to euro
        for year, pair in gdp[geo].items():
            if pair[0] is None and geo == "EU27_2020":
                pair[0] = pair[1]

    # --- Ludność ---
    m, r = fetch("nama_10_pe", geo=GEOS, unit="THS_PER", na_item="POP_NC", sinceTimePeriod=SINCE)
    meta_all["nama_10_pe"] = m["updated"]
    pop = {}
    for (freq, unit, item, geo, year), v in r.items():
        nested_set(pop, [geo, year], v)

    # --- Parytety siły nabywczej (waluta krajowa za 1 PPS) ---
    m, r = fetch("prc_ppp_ind", geo=GEOS, na_item="PPP_EU27_2020", ppp_cat="GDP",
                 sinceTimePeriod=SINCE)
    meta_all["prc_ppp_ind"] = m["updated"]
    ppp = {}
    dims = m["dims"]
    for key, v in r.items():
        rec = dict(zip(dims, key))
        nested_set(ppp, [rec["geo"], rec["time"]], v)

    # --- Dochody, wydatki, wynik (mln waluty krajowej) ---
    main_data = {}
    for unit in ["MIO_NAC", "MIO_EUR"]:
        m, r = fetch("gov_10a_main", geo=GEOS, unit=unit, sector="S13", na_item=MAIN_ITEMS,
                     sinceTimePeriod=SINCE)
        meta_all["gov_10a_main"] = m["updated"]
        for (freq, u, sector, item, geo, year), v in r.items():
            if unit == "MIO_EUR" and geo != "EU27_2020":
                continue
            if unit == "MIO_NAC" and geo == "EU27_2020":
                continue
            nested_set(main_data, [geo, year, item], v)

    # --- Szczegóły podatków: PIT, CIT, akcyza (gov_10a_taxag) ---
    # gov_10a_main nie podaje podziału PIT/CIT m.in. dla Polski, a gov_10a_taxag – tak.
    tax_items = {"D51A_C1": "PIT", "D51B_C2": "CIT", "D214A": "EXC", "D2122C": "EXC_IMP", "D211": "VAT"}
    m, r = fetch("gov_10a_taxag", geo=GEOS, unit="MIO_NAC", sector="S13", na_item=list(tax_items),
                 sinceTimePeriod=SINCE)
    meta_all["gov_10a_taxag"] = m["updated"]
    taxag = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(taxag, [rec["geo"], rec["time"], tax_items[rec["na_item"]]], v)
    m, r = fetch("gov_10a_taxag", geo="EU27_2020", unit="MIO_EUR", sector="S13", na_item=list(tax_items),
                 sinceTimePeriod=SINCE)
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(taxag, [rec["geo"], rec["time"], tax_items[rec["na_item"]]], v)

    # Kontrola: VAT z obu tabel powinien być zgodny
    for geo, years in taxag.items():
        for year, vals in years.items():
            main_vat = main_data.get(geo, {}).get(year, {}).get("D211REC")
            if main_vat and vals.get("VAT") and abs(main_vat - vals["VAT"]) > 0.01 * main_vat:
                print(f"UWAGA: VAT {geo} {year}: gov_10a_main {main_vat:.0f} vs taxag {vals['VAT']:.0f}")

    # --- Dług publiczny (% PKB) ---
    m, r = fetch("gov_10dd_edpt1", geo=GEOS, unit="PC_GDP", sector="S13", na_item="GD",
                 sinceTimePeriod=SINCE)
    meta_all["gov_10dd_edpt1"] = m["updated"]
    debt = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(debt, [rec["geo"], rec["time"]], v)

    # --- Wydatki wg funkcji COFOG (mln waluty krajowej) ---
    cofog = {}
    cofog_labels = {}
    for unit in ["MIO_NAC", "MIO_EUR"]:
        geos = [g for g in GEOS if g != "EU27_2020"] if unit == "MIO_NAC" else ["EU27_2020"]
        m, r = fetch("gov_10a_exp", geo=geos, unit=unit, sector="S13", na_item="TE",
                     sinceTimePeriod=SINCE)
        meta_all["gov_10a_exp"] = m["updated"]
        cofog_labels.update(m["labels"]["cofog99"])
        for (freq, u, sector, code, item, geo, year), v in r.items():
            nested_set(cofog, [geo, year, code], v)

    # Kontrola spójności: suma funkcji GF01..GF10 = TOTAL
    for geo, years in cofog.items():
        for year, codes in years.items():
            if "TOTAL" not in codes:
                continue
            s = sum(codes.get(f"GF{i:02d}", 0) for i in range(1, 11))
            if abs(s - codes["TOTAL"]) > max(2.0, 0.002 * codes["TOTAL"]):
                print(f"UWAGA: {geo} {year} suma funkcji {s:.0f} != TOTAL {codes['TOTAL']:.0f}")

    # --- Polska: podsektory (pomost "budżet państwa -> cały sektor") ---
    # S1311 rząd centralny (budżet, fundusze w BGK, fundusze celowe, agencje),
    # S1313 samorządy, S1314 fundusze zabezpieczenia społecznego (FUS, KRUS, NFZ).
    # Dane podsektorów są skonsolidowane wewnątrz podsektora, ale nie między nimi,
    # więc suma podsektorów minus S13 = przepływy między podsektorami.
    m, r = fetch("gov_10a_main", geo="PL", unit="MIO_NAC", sector=["S13", "S1311", "S1313", "S1314"],
                 na_item=["TE", "TR", "D41PAY"], sinceTimePeriod=SINCE)
    pl_sub = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(pl_sub, [rec["time"], rec["sector"], rec["na_item"]], v)

    # --- Strony dziedzinowe ---
    # Wydatki w funkcji według rodzaju (ESA): wynagrodzenia, zakupy, inwestycje, świadczenia, transfery.
    # TE = D1 + P2_D29_D5_D8 + D3 + D4 + D62 + D632 + D7 + D9 + OP5ANP
    cofog_eco = {}
    for unit in ["MIO_NAC", "MIO_EUR"]:
        geos = [g for g in GEOS if g != "EU27_2020"] if unit == "MIO_NAC" else ["EU27_2020"]
        m, r = fetch("gov_10a_exp", geo=geos, unit=unit, sector="S13", cofog99=DOMAIN_FUNCS,
                     na_item=ECO_ITEMS, sinceTimePeriod=SINCE_DOMAIN)
        for key, v in r.items():
            rec = dict(zip(m["dims"], key))
            nested_set(cofog_eco, [rec["geo"], rec["time"], rec["cofog99"], rec["na_item"]], v)
    for geo, years in cofog_eco.items():
        for year, funcs in years.items():
            for code, items in funcs.items():
                parts = [items.get(i) for i in ECO_ITEMS if i != "TE"]
                if items.get("TE") and None not in parts and abs(sum(parts) - items["TE"]) > max(2.0, 0.002 * items["TE"]):
                    print(f"UWAGA: {geo} {year} {code} suma rodzajów {sum(parts):.0f} != TE {items['TE']:.0f}")

    # Polska: wydatki w funkcji według podsektorów (bez konsolidacji między podsektorami).
    m, r = fetch("gov_10a_exp", geo="PL", unit="MIO_NAC", sector=["S13", "S1311", "S1313", "S1314"],
                 cofog99=DOMAIN_FUNCS, na_item="TE", sinceTimePeriod=SINCE_DOMAIN)
    pl_cofog_sub = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(pl_cofog_sub, [rec["time"], rec["cofog99"], rec["sector"]], v)

    # Zdrowie: bieżące wydatki na zdrowie według schematu finansowania (SHA 2011).
    # HF1 – publiczne i obowiązkowe ubezpieczenia, HF2 – dobrowolne, HF3 – z kieszeni pacjentów.
    m, r = fetch("hlth_sha11_hf", geo=GEOS, unit=["PC_GDP", "PC_CHE"], icha11_hf=["TOT_HF", "HF1", "HF2", "HF3"],
                 sinceTimePeriod=SINCE_DOMAIN)
    meta_all["hlth_sha11_hf"] = m["updated"]
    health = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(health, [rec["geo"], rec["time"], rec["unit"], rec["icha11_hf"]], v)

    # Środowisko: podatki ekologiczne (energia, transport, zanieczyszczenia i zasoby).
    m, r = fetch("env_ac_tax", geo=GEOS, unit=["PC_GDP", "PC_TSCO"], tax=["ENV", "NRG", "TRA", "POL_RES"],
                 sinceTimePeriod=SINCE_DOMAIN)
    meta_all["env_ac_tax"] = m["updated"]
    env_tax = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(env_tax, [rec["geo"], rec["time"], rec["unit"], rec["tax"]], v)

    # Emerytury: wskaźnik obciążenia demograficznego (osoby 65+ na 100 osób w wieku 15–64).
    m, r = fetch("demo_pjanind", geo=GEOS, indic_de="OLDDEP1", sinceTimePeriod="2005")
    meta_all["demo_pjanind"] = m["updated"]
    old_dep = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(old_dep, [rec["geo"], rec["time"]], v)

    # Edukacja: publiczne wydatki na ucznia (PPS) według poziomu. Relację do PKB na mieszkańca liczy strona.
    m, r = fetch("educ_uoe_fine09", geo=GEOS, unit="PPS", isced11=EDU_LEVELS,
                 sinceTimePeriod=SINCE_DOMAIN)
    meta_all["educ_uoe_fine09"] = m["updated"]
    per_pupil = {}
    for key, v in r.items():
        rec = dict(zip(m["dims"], key))
        nested_set(per_pupil, [rec["geo"], rec["time"], rec["unit"], rec["isced11"]], v)

    years_main = sorted({y for g in main_data.values() for y, v in g.items() if "TE" in v})
    years_cofog = sorted({y for g in cofog.values() for y, v in g.items() if "TOTAL" in v})

    out = {
        "generated": datetime.date.today().isoformat(),
        "updated": meta_all,
        "geos": GEOS,
        "yearsMain": years_main,
        "yearsCofog": years_cofog,
        "gdp": gdp,
        "pop": pop,
        "ppp": ppp,
        "main": main_data,
        "debt": debt,
        "taxag": taxag,
        "cofog": cofog,
        "cofogLabelsEn": cofog_labels,
        "plSub": pl_sub,
        "cofogEco": cofog_eco,
        "plCofogSub": pl_cofog_sub,
        "health": health,
        "envTax": env_tax,
        "oldDep": old_dep,
        "perPupil": per_pupil,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Zapisano {OUT} ({os.path.getsize(OUT) / 1024:.0f} KB)")
    print("Lata (sumy):", years_main[0], "–", years_main[-1])
    print("Lata (COFOG):", years_cofog[0], "–", years_cofog[-1])


if __name__ == "__main__":
    main()
