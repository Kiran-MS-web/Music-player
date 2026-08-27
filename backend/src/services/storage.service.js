const fs = require('fs');
const path = require('path');

let ImageKitClient = null;
try {
    if (process.env.IMAGEKIT_PRIVATE_KEY && process.env.IMAGEKIT_PUBLIC_KEY && process.env.IMAGEKIT_URL_ENDPOINT) {
        const { ImageKit } = require("@imagekit/nodejs");
        ImageKitClient = new ImageKit({
            privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
            publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
            urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
        });
    }
} catch (e) {
    console.warn("ImageKit initialization note:", e.message);
}

// Uploads a file (buffer/base64) to ImageKit or saves to local disk as fallback
async function uploadFile(fileBuffer, originalName = "track.mp3", folder = "music") {
    // If ImageKit credentials are valid and active, try ImageKit upload
    if (ImageKitClient && process.env.IMAGEKIT_PRIVATE_KEY && !process.env.IMAGEKIT_PRIVATE_KEY.includes('sample')) {
        try {
            const base64File = Buffer.isBuffer(fileBuffer) ? fileBuffer.toString('base64') : fileBuffer;
            const result = await ImageKitClient.files.upload({
                file: base64File,
                fileName: "melodia_" + Date.now() + "_" + originalName.replace(/\s+/g, "_"),
                folder: `melodia/${folder}`
            });
            if (result && result.url) {
                return { url: result.url };
            }
        } catch (err) {
            console.warn("ImageKit upload error, using local storage fallback:", err.message);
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

    const host = `http://localhost:${process.env.PORT || 5000}`;
    return {
        url: `${host}/uploads/${folder}/${safeName}`,
        localPath: filePath
    };
}

module.exports = { uploadFile };