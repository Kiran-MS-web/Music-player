const fs = require('fs');
const path = require('path');

function getImageKitInstance() {
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

    if (!privateKey || !publicKey || !urlEndpoint) {
        return null;
    }

    try {
        const ImageKit = require("@imagekit/nodejs");
        return new ImageKit({
            privateKey: privateKey.trim(),
            publicKey: publicKey.trim(),
            urlEndpoint: urlEndpoint.trim(),
        });
    } catch (e) {
        console.warn("ImageKit initialization note:", e.message);
        return null;
    }
}

// Uploads a file (buffer/base64) to ImageKit or saves to local disk as fallback
async function uploadFile(fileBuffer, originalName = "track.mp3", folder = "music") {
    const ik = getImageKitInstance();

    // If ImageKit credentials are valid and active, try ImageKit upload
    if (ik) {
        try {
            const base64File = Buffer.isBuffer(fileBuffer) ? fileBuffer.toString('base64') : fileBuffer;
            const result = await ik.files.upload({
                file: base64File,
                fileName: "melodia_" + Date.now() + "_" + originalName.replace(/\s+/g, "_"),
                folder: `melodia/${folder}`
            });
            if (result && result.url) {
                return { url: result.url };
            }
        } catch (err) {
            console.error("ImageKit upload failed, falling back to local server storage:", err.message);
        }
    }

    // Local disk storage fallback
    const uploadsDir = path.join(__dirname, '../../uploads', folder);
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const ext = path.extname(originalName) || (folder === 'music' ? '.mp3' : '.jpg');
    const safeName = "melodia_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8) + ext;
    const filePath = path.join(uploadsDir, safeName);

    const buffer = Buffer.isBuffer(fileBuffer) ? fileBuffer : Buffer.from(fileBuffer, 'base64');
    fs.writeFileSync(filePath, buffer);

    let host = process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL;
    if (!host) {
        if (process.env.NODE_ENV === 'production') {
            host = 'https://music-player-oek9.onrender.com';
        } else {
            host = `http://localhost:${process.env.PORT || 5000}`;
        }
    }
    host = host.replace(/\/$/, '');

    return {
        url: `${host}/uploads/${folder}/${safeName}`,
        localPath: filePath
    };
}

module.exports = { uploadFile };