# Budżet państwa w liczbach

Statyczna strona (GitHub Pages) o finansach publicznych Polski na tle wybranych krajów Europy:

- **skala**: wydatki, dochody, deficyt, dług i odsetki (kwoty, % PKB, na mieszkańca),
- **liczby, które krążą w dyskusjach**: pary liczb, które obie są prawdziwe, ale liczone według różnych
  definicji (wydatki, deficyt, dług, odsetki, obronność, „administracja”); każda karta ma własny link,
- **budżet państwa a cały sektor publiczny**: wykres kaskadowy od wydatków budżetu państwa do wydatków
  całego sektora, różnica między deficytem budżetu i sektora oraz długiem wg definicji krajowej i UE,
- **dochody** według źródła: VAT, akcyza, PIT, CIT, składki, transfery z UE i inne,
- **wydatki** według funkcji (COFOG) z podkategoriami,
- **co ludzie chcą ciąć, a ile to kosztuje**: odpowiedzi z sondażu CBOS zestawione z wydatkami na te obszary,
- **cztery kluczowe obszary**: ochrona zdrowia, edukacja, obronność (z porównaniem Eurostat a NATO), ochrona socjalna,
- **tabela** wszystkich krajów.

W menu wybiera się kraj, kraj do porównania (domyślnie UE-27 łącznie), rok i jednostkę
(% PKB, % całości, na mieszkańca w PPS lub w euro). Ustawienia trafiają do adresu strony, więc
konkretny widok można komuś wysłać jako link.

Kraje: Polska, Niemcy, Francja, Włochy, Hiszpania, Holandia, Szwecja, Finlandia, Czechy, Słowacja,
Węgry, Rumunia, Litwa, Łotwa, Estonia oraz UE-27.

UE-27 to kraje Unii liczone łącznie, nie średnia 27 krajów: % PKB to suma wydatków podzielona
przez sumę PKB, więc najwięcej ważą największe gospodarki.

## Dlaczego cały sektor, a nie „budżet państwa”

Ustawa budżetowa nie obejmuje m.in. NFZ, FUS (ZUS), samorządów i funduszy w BGK, np. Funduszu
Wsparcia Sił Zbrojnych. Do tego w każdym kraju zadania są inaczej podzielone między budżet
centralny, fundusze i samorządy. Porównywalne między krajami są więc tylko dane dla całego
sektora instytucji rządowych i samorządowych (S.13, ESA 2010), które publikuje Eurostat.

## Dane

| Plik | Źródło |
|---|---|
| `data/eurostat.json` | Eurostat: `gov_10a_exp`, `gov_10a_main` (dla Polski także podsektory S.1311, S.1313, S.1314), `gov_10a_taxag`, `gov_10dd_edpt1`, `nama_10_gdp`, `nama_10_pe`, `prc_ppp_ind` |
| `data/extra.json` | NATO, *Defence Investment of NATO Countries (2014–2026)*, tab. 3 (przepisane ręcznie, bo PDF jest skanem); budżet państwa 2025 i 2026, dług Polski wg definicji krajowej i UE (biuletyn kwartalny), skutki reformy dochodów samorządów i wybrane wydatki budżetu (sprawozdanie za I–XII 2025 r.) według Ministerstwa Finansów; sondaż CBOS 80/2024 z przypisaniem kategorii do funkcji COFOG |

Odświeżenie danych Eurostatu (wymaga tylko Pythona 3, bez dodatkowych pakietów):

```bash
python3 scripts/fetch_data.py
```

Dane NATO, Ministerstwa Finansów i CBOS w `data/extra.json` aktualizuje się ręcznie.

## Lektury

W [`lektury/`](lektury/README.md) są raporty KE, MF i NIK o strukturze i ściągalności podatków w Polsce i UE. Jest tam też spis innych analiz (MFW, OECD, IBS, EU Tax Observatory) ze streszczeniem, co z nich wynika dla jakości usług publicznych i nierówności. Strona z nich nie korzysta.

## Podgląd lokalny

Strona wczytuje pliki JSON, więc nie zadziała otwarta bezpośrednio z dysku (`file://`). Trzeba ją uruchomić przez serwer:

```bash
python3 -m http.server 8000
```

Potem otwórz http://localhost:8000.

## Publikacja na GitHub Pages

Settings → Pages → *Deploy from a branch* → gałąź `main`, katalog `/ (root)`. Strona nie ma
kroku budowania; plik `.nojekyll` wyłącza przetwarzanie przez Jekyll.
