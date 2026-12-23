from __future__ import annotations

import argparse
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
    "master/geojson/ne_110m_admin_0_countries.geojson"
)

REGIONS: dict[str, dict] = {
    "Sudamérica": {
        "bbox": (-82.0, -56.0, -34.0, 13.0),
        "viewBox": "0 0 560 620",
        "codes": {
            "CHL", "ARG", "BRA", "PER", "COL", "URY", "PRY",
            "BOL", "ECU", "VEN", "GUY", "SUR", "GUF",
        },
    },
    "Centroamérica": {
        "bbox": (-93.0, 6.5, -59.0, 24.0),
        "viewBox": "0 0 680 460",
        "codes": {
            "GTM", "BLZ", "HND", "SLV", "NIC", "CRI", "PAN",
            "CUB", "JAM", "HTI", "DOM", "PRI", "BHS", "TTO", "BRB",
        },
    },
    "Norteamérica": {
        "bbox": (-170.0, 12.0, -10.0, 84.0),
        "viewBox": "0 0 700 520",
        "codes": {"CAN", "USA", "MEX", "GRL"},
    },
    "Europa": {
        "bbox": (-26.0, 34.0, 42.0, 72.0),
        "viewBox": "0 0 640 500",
        "codes": {
            "ISL", "GBR", "IRL", "PRT", "ESP", "FRA", "AND", "BEL", "NLD", "LUX",
            "DEU", "CHE", "AUT", "ITA", "DNK", "NOR", "SWE", "FIN", "EST", "LVA",
            "LTU", "POL", "CZE", "SVK", "HUN", "ROU", "BGR", "GRC", "HRV", "SVN",
            "BIH", "SRB", "MNE", "ALB", "MKD", "UKR", "BLR", "MDA", "CYP",
        },
    },
    "África": {
        "bbox": (-20.0, -36.0, 54.0, 38.0),
        "viewBox": "0 0 620 620",
        "codes": {
            "MAR", "DZA", "TUN", "LBY", "EGY", "MRT", "MLI", "NER", "TCD", "SDN",
            "ERI", "DJI", "SOM", "ETH", "SSD", "CAF", "CMR", "NGA", "BEN", "TGO",
            "GHA", "CIV", "LBR", "SLE", "GIN", "GNB", "GMB", "SEN", "GNQ", "GAB",
            "COG", "COD", "AGO", "NAM", "BWA", "ZWE", "ZMB", "MWI", "MOZ", "MDG",
            "TZA", "KEN", "UGA", "RWA", "BDI", "ZAF", "LSO", "SWZ",
        },
    },
    "Asia": {
        "bbox": (26.0, -11.0, 148.0, 78.0),
        "viewBox": "0 0 680 500",
        "codes": {
            "TUR", "GEO", "ARM", "AZE", "CYP", "SYR", "IRQ", "IRN", "SAU", "ARE",
            "OMN", "YEM", "JOR", "LBN", "ISR", "KWT", "QAT", "AFG", "PAK", "IND",
            "NPL", "BTN", "BGD", "LKA", "MMR", "THA", "LAO", "KHM", "VNM", "MYS",
            "IDN", "PHL", "TWN", "CHN", "MNG", "KOR", "PRK", "JPN", "KAZ", "UZB",
            "TKM", "KGZ", "TJK", "RUS",
        },
    },
    "Oceanía": {
        "bbox": (110.0, -50.0, 180.0, 5.0),
        "viewBox": "0 0 600 440",
        "codes": {"AUS", "NZL", "PNG", "FJI", "SLB", "VUT", "NCL"},
    },
}

NAME_ES_FALLBACK: dict[str, str] = {
    # Sudamérica
    "CHL": "Chile", "ARG": "Argentina", "BRA": "Brasil", "PER": "Perú",
    "COL": "Colombia", "URY": "Uruguay", "PRY": "Paraguay", "BOL": "Bolivia",
    "ECU": "Ecuador", "VEN": "Venezuela", "GUY": "Guyana", "SUR": "Surinam",
    "GUF": "Guayana Francesa",
    # Centroamérica y Caribe
    "GTM": "Guatemala", "BLZ": "Belice", "HND": "Honduras", "SLV": "El Salvador",
    "NIC": "Nicaragua", "CRI": "Costa Rica", "PAN": "Panamá",
    "CUB": "Cuba", "JAM": "Jamaica", "HTI": "Haití", "DOM": "Rep. Dominicana",
    "PRI": "Puerto Rico", "BHS": "Bahamas", "TTO": "Trinidad y Tobago", "BRB": "Barbados",
    # Norteamérica
    "CAN": "Canadá", "USA": "Estados Unidos", "MEX": "México", "GRL": "Groenlandia",
    # Europa
    "ISL": "Islandia", "GBR": "Reino Unido", "IRL": "Irlanda", "PRT": "Portugal",
    "ESP": "España", "FRA": "Francia", "AND": "Andorra", "BEL": "Bélgica",
    "NLD": "Países Bajos", "LUX": "Luxemburgo", "DEU": "Alemania", "CHE": "Suiza",
    "AUT": "Austria", "ITA": "Italia", "DNK": "Dinamarca", "NOR": "Noruega",
    "SWE": "Suecia", "FIN": "Finlandia", "EST": "Estonia", "LVA": "Letonia",
    "LTU": "Lituania", "POL": "Polonia", "CZE": "Chequia", "SVK": "Eslovaquia",
    "HUN": "Hungría", "ROU": "Rumania", "BGR": "Bulgaria", "GRC": "Grecia",
    "HRV": "Croacia", "SVN": "Eslovenia", "BIH": "Bosnia y H.",
    "SRB": "Serbia", "MNE": "Montenegro", "ALB": "Albania", "MKD": "Macedonia del N.",
    "UKR": "Ucrania", "BLR": "Bielorrusia", "MDA": "Moldavia", "CYP": "Chipre",
    # África
    "MAR": "Marruecos", "DZA": "Argelia", "TUN": "Túnez", "LBY": "Libia",
    "EGY": "Egipto", "MRT": "Mauritania", "MLI": "Malí", "NER": "Níger",
    "TCD": "Chad", "SDN": "Sudán", "ERI": "Eritrea", "DJI": "Yibuti",
    "SOM": "Somalia", "ETH": "Etiopía", "SSD": "Sudán del Sur", "CAF": "Rep. Centroafricana",
    "CMR": "Camerún", "NGA": "Nigeria", "BEN": "Benín", "TGO": "Togo",
    "GHA": "Ghana", "CIV": "Costa de Marfil", "LBR": "Liberia", "SLE": "Sierra Leona",
    "GIN": "Guinea", "GNB": "Guinea-Bisáu", "GMB": "Gambia", "SEN": "Senegal",
    "GNQ": "Guinea Ecuatorial", "GAB": "Gabón", "COG": "Congo", "COD": "R. D. del Congo",
    "AGO": "Angola", "NAM": "Namibia", "BWA": "Botsuana", "ZWE": "Zimbabue",
    "ZMB": "Zambia", "MWI": "Malaui", "MOZ": "Mozambique", "MDG": "Madagascar",
    "TZA": "Tanzania", "KEN": "Kenia", "UGA": "Uganda", "RWA": "Ruanda",
    "BDI": "Burundi", "ZAF": "Sudáfrica", "LSO": "Lesoto", "SWZ": "Esuatini",
    # Asia
    "TUR": "Turquía", "GEO": "Georgia", "ARM": "Armenia", "AZE": "Azerbaiyán",
    "SYR": "Siria", "IRQ": "Irak", "IRN": "Irán", "SAU": "Arabia Saudita",
    "ARE": "Emiratos Árabes", "OMN": "Omán", "YEM": "Yemen", "JOR": "Jordania",
    "LBN": "Líbano", "ISR": "Israel", "KWT": "Kuwait", "QAT": "Catar",
    "AFG": "Afganistán", "PAK": "Pakistán", "IND": "India", "NPL": "Nepal",
    "BTN": "Bután", "BGD": "Bangladés", "LKA": "Sri Lanka", "MMR": "Birmania",
    "THA": "Tailandia", "LAO": "Laos", "KHM": "Camboya", "VNM": "Vietnam",
    "MYS": "Malasia", "IDN": "Indonesia", "PHL": "Filipinas", "TWN": "Taiwán",
    "CHN": "China", "MNG": "Mongolia", "KOR": "Corea del Sur", "PRK": "Corea del Norte",
    "JPN": "Japón", "KAZ": "Kazajistán", "UZB": "Uzbekistán", "TKM": "Turkmenistán",
    "KGZ": "Kirguistán", "TJK": "Tayikistán", "RUS": "Rusia",
    "TLS": "Timor Oriental", "BRN": "Brunéi", "SGP": "Singapur",
    # Oceanía
    "AUS": "Australia", "NZL": "Nueva Zelanda", "PNG": "Papúa Nueva Guinea",
    "FJI": "Fiyi", "SLB": "Islas Salomón", "VUT": "Vanuatu", "NCL": "Nueva Caledonia",
}


def resolve_iso3(props: dict) -> str:
    for key in ("ISO_A3", "ADM0_A3", "GU_A3", "SOV_A3"):
        val = (props.get(key) or "").strip().upper()
        if val and val != "-99":
            return val
    return ""


def resolve_iso2(props: dict) -> str:
    for key in ("ISO_A2", "ISO_A2_EH", "WB_A2"):
        val = (props.get(key) or "").strip().upper()
        if len(val) == 2 and val != "-99":
            return val
    return ""


def iso2_to_flag(code2: str) -> str:
    if not code2 or len(code2) != 2:
        return "🏳️"
    return "".join(chr(127397 + ord(c)) for c in code2)


def project_ring(
    ring: list[list[float]],
    bbox: tuple[float, float, float, float],
    w: float,
    h: float,
    pad: float = 34.0,
) -> str:
    if len(ring) < 3:
        return ""
    min_lon, min_lat, max_lon, max_lat = bbox
    lon_span = max(max_lon - min_lon, 1e-6)
    lat_span = max(max_lat - min_lat, 1e-6)

    scale = min((w - 2 * pad) / lon_span, (h - 2 * pad) / lat_span)
    used_w = lon_span * scale
    used_h = lat_span * scale
    off_x = (w - used_w) / 2.0
    off_y = (h - used_h) / 2.0

    cmds: list[str] = []
    for i, pt in enumerate(ring):
        if len(pt) < 2:
            continue
        lon, lat = float(pt[0]), float(pt[1])
        x = off_x + (lon - min_lon) * scale
        y = off_y + (max_lat - lat) * scale * 0.92
        cmds.append(f"{'M' if i == 0 else 'L'}{x:.1f} {y:.1f}")
    if len(cmds) < 3:
        return ""
    return " ".join(cmds) + " Z"


def geom_to_d(
    geom: dict,
    bbox: tuple[float, float, float, float],
    w: float,
    h: float,
) -> str:
    gtype = geom.get("type")
    coords = geom.get("coordinates") or []
    parts: list[str] = []

    if gtype == "Polygon":
        for ring in coords:
            d = project_ring(ring, bbox, w, h)
            if d:
                parts.append(d)
    elif gtype == "MultiPolygon":
        for poly in coords:
            for ring in poly:
                d = project_ring(ring, bbox, w, h)
                if d:
                    parts.append(d)
    return " ".join(parts)


def approx_centroid(
    geom: dict,
    bbox: tuple[float, float, float, float],
    w: float,
    h: float,
) -> tuple[float, float]:
    pts: list[list[float]] = []
    gtype = geom.get("type")
    coords = geom.get("coordinates") or []

    if gtype == "Polygon" and coords:
        pts = coords[0]
    elif gtype == "MultiPolygon" and coords:
        pts = max((p[0] for p in coords if p and p[0]), key=len, default=[])

    if not pts:
        return (round(w / 2, 1), round(h / 2, 1))

    min_lon, min_lat, max_lon, max_lat = bbox
    lon_span = max(max_lon - min_lon, 1e-6)
    lat_span = max(max_lat - min_lat, 1e-6)
    scale = min((w - 68) / lon_span, (h - 68) / lat_span)
    off_x = (w - lon_span * scale) / 2.0
    off_y = (h - lat_span * scale) / 2.0

    valid = [p for p in pts if len(p) >= 2]
    if not valid:
        return (round(w / 2, 1), round(h / 2, 1))

    lon = sum(float(p[0]) for p in valid) / len(valid)
    lat = sum(float(p[1]) for p in valid) / len(valid)
    cx = off_x + (lon - min_lon) * scale
    cy = off_y + (max_lat - lat) * scale * 0.92
    return (round(cx, 1), round(cy, 1))


def load_geojson(input_path: str | None, url: str) -> dict:
    if input_path:
        return json.loads(Path(input_path).read_text(encoding="utf-8"))
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Genera public/data/continents-svg.json desde GeoJSON de países."
    )
    parser.add_argument("--input", help="Ruta a GeoJSON local (opcional)")
    parser.add_argument("--url", default=DEFAULT_URL, help="URL de GeoJSON remoto")
    parser.add_argument(
        "--out",
        default=str(ROOT / "public" / "data" / "continents-svg.json"),
        help="Ruta de salida JSON",
    )
    args = parser.parse_args()

    data = load_geojson(args.input, args.url)
    features = data.get("features") or []
    output: dict[str, dict] = {}

    for region, cfg in REGIONS.items():
        _, _, w, h = [float(x) for x in cfg["viewBox"].split()]
        bbox = cfg["bbox"]
        code_set: set[str] = cfg["codes"]
        shapes: list[dict] = []
        seen_codes: set[str] = set()

        for feat in features:
            props = feat.get("properties") or {}
            iso3 = resolve_iso3(props)
            if iso3 not in code_set:
                continue

            geom = feat.get("geometry")
            if not geom:
                continue

            d = geom_to_d(geom, bbox, w, h)
            if not d:
                continue

            iso2 = resolve_iso2(props)
            code = iso2 if iso2 else iso3
            if code in seen_codes:
                continue
            seen_codes.add(code)

            cx, cy = approx_centroid(geom, bbox, w, h)
            name = (
                NAME_ES_FALLBACK.get(iso3)
                or props.get("NAME_ES")
                or props.get("NAME_LAT")
                or props.get("NAME")
                or iso3
            )

            shapes.append({
                "code": code,
                "name": name,
                "flag": iso2_to_flag(iso2),
                "x": cx,
                "y": cy,
                "d": d,
            })

        shapes.sort(key=lambda s: s["name"])
        output[region] = {"viewBox": cfg["viewBox"], "shapes": shapes}
        print(f"{region}: {len(shapes)} países")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        json.dumps(output, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Generado: {out_path}")


if __name__ == "__main__":
    main()