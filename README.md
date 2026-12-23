# Regalo para Valentina

## Prueba local
1. Compila datos:
   `python scripts/build_data.py`
2. Levanta servidor local:
   `python -m http.server 8000 --directory public`
3. Abre `http://localhost:8000`

## Deploy en Vercel
1. Sube el repo a GitHub e impórtalo en Vercel (usa `outputDirectory: "public"`).
2. Genera el QR apuntando a tu URL:
   `python scripts/make_qr.py https://TU-URL.vercel.app`