from __future__ import annotations

import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
PUBLIC_DIR = ROOT / "public"
PUBLIC_PHOTOS_DIR = PUBLIC_DIR / "fotos" / "assets"

ALLOWED_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def main() -> None:
    config_path = DATA_DIR / "config.json"
    carta_path = DATA_DIR / "carta.md"
    manifest_path = DATA_DIR / "fotos" / "manifest.json"
    viajes_path = DATA_DIR / "viajes.json"

    if not config_path.exists():
        raise FileNotFoundError(f"Falta {config_path}")
    if not carta_path.exists():
        raise FileNotFoundError(f"Falta {carta_path}")
    if not manifest_path.exists():
        raise FileNotFoundError(f"Falta {manifest_path}")

    config = json.loads(config_path.read_text(encoding="utf-8"))
    carta_md = carta_path.read_text(encoding="utf-8").strip()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    if viajes_path.exists():
        viajes = json.loads(viajes_path.read_text(encoding="utf-8"))
    else:
        viajes = {"regions_order": [], "countries": []}

    PUBLIC_PHOTOS_DIR.mkdir(parents=True, exist_ok=True)

    # Limpia assets previos para evitar archivos huérfanos
    for old_file in PUBLIC_PHOTOS_DIR.iterdir():
        if old_file.is_file():
            old_file.unlink()

    photos_out: list[dict[str, str]] = []
    for item in manifest.get("photos", []):
        rel_file = item.get("file", "").lstrip("/")
        src_file = DATA_DIR / "fotos" / rel_file

        if src_file.exists() and src_file.suffix.lower() in ALLOWED_EXTS:
            dest_name = src_file.name
            shutil.copy2(src_file, PUBLIC_PHOTOS_DIR / dest_name)
            web_path = f"./fotos/assets/{dest_name}"
        else:
            web_path = ""

        photos_out.append(
            {
                "src": web_path,
                "caption": item.get("caption", ""),
                "date": item.get("date", ""),
            }
        )

    payload = {
        "config": config,
        "carta_md": carta_md,
        "photos": photos_out,
        "viajes": viajes,
    }

    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    out_json = PUBLIC_DIR / "data.json"
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK -> {out_json} ({len(photos_out)} fotos, {len(viajes.get('countries', []))} países)")


if __name__ == "__main__":
    main()