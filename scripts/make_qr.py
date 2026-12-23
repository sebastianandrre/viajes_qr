from __future__ import annotations

import argparse
from pathlib import Path

import qrcode

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera un QR para el regalo.")
    parser.add_argument("url", help="URL final (ej: https://regalo-valentina.vercel.app)")
    parser.add_argument(
        "-o",
        "--out",
        default=str(ROOT / "public" / "qr-valentina.png"),
        help="Ruta de salida del PNG",
    )
    parser.add_argument("--fill", default="#6e1f3a", help="Color de los módulos QR")
    parser.add_argument("--back", default="#f6e9e4", help="Color de fondo del QR")
    args = parser.parse_args()

    url = args.url.strip()
    if not url.startswith(("https://", "http://")):
        raise SystemExit("La URL debe empezar con https:// o http://")

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill_color=args.fill, back_color=args.back)
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path)
    print(f"QR guardado en: {out_path}")


if __name__ == "__main__":
    main()