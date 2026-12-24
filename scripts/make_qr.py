from pathlib import Path
import qrcode

URL = "https://valeteamo-eight.vercel.app/#album"
OUT = Path("public/qr-valentina.png")

OUT.parent.mkdir(parents=True, exist_ok=True)
qr = qrcode.QRCode(
    version=None,
    error_correction=qrcode.constants.ERROR_CORRECT_M,
    box_size=12,
    border=4,
)
qr.add_data(URL)
qr.make(fit=True)

img = qr.make_image(fill_color="#220d18", back_color="#f6e9e4")
img.save(OUT)
print(f"QR generado en {OUT} -> {URL}")