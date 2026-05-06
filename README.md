# QR Code Generator

A modern, responsive QR code generator built with Next.js and Tailwind CSS.

## Features

- **URL QR Codes** — Generate QR codes for any website URL
- **Text QR Codes** — Encode any text content
- **Contact QR Codes** (vCard) — Share contact information easily
- **Customization** — Colors, shapes, center images/icons
- **Export** — Download as PNG image

## Tech Stack

- Next.js 15 (static export)
- React 19
- TypeScript
- Tailwind CSS
- QRious (QR generation)
- Lucide React (icons)

## Docker

```bash
# Build and run
docker-compose up -d

# Or manually
docker build -t qr-app .
docker run -d -p 55555:55555 qr-app
```

## Development

```bash
npm install
npm run dev      # Port 55555
npm run build    # Static export to dist/
```

## License

MIT
