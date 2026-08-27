const musicModel = require("../models/music.model");
const albumModel = require("../models/album.model");
const { uploadFile } = require("../services/storage.service");

function getPublicHost() {
    let host = process.env.RENDER_EXTERNAL_URL || process.env.BACKEND_URL;
    if (!host) {
        if (process.env.NODE_ENV === 'production') {
            host = 'https://music-player-oek9.onrender.com';
        } else {
            host = `http://localhost:${process.env.PORT || 5000}`;
        }
    }
    return host.replace(/\/$/, '');
}

function normalizeTrack(track) {
    if (!track) return track;
    const doc = track.toObject ? track.toObject() : { ...track };
    const publicHost = getPublicHost();

    if (doc.uri && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(doc.uri)) {
        doc.uri = doc.uri.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, publicHost);
    }
    if (doc.coverImage && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(doc.coverImage)) {
        doc.coverImage = doc.coverImage.replace(/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, publicHost);
    }
    return doc;
}

// Create / Upload a new song track (Artist only)
async function createMusic(req, res) {
    try {
        const { title, albumId } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Song title is required" });
        }

        const musicFile = req.files && req.files.music ? req.files.music[0] : (req.file || null);
        if (!musicFile) {
            return res.status(400).json({ message: "Audio file is required" });
        }

        // Upload audio
        const audioUpload = await uploadFile(musicFile.buffer, musicFile.originalname, "music");

        // Optional cover image
        let coverImageUrl = "";
        if (req.files && req.files.coverImage && req.files.coverImage[0]) {
            const coverFile = req.files.coverImage[0];
            const coverUpload = await uploadFile(coverFile.buffer, coverFile.originalname, "covers");
            coverImageUrl = coverUpload.url;
        }

        const music = await musicModel.create({
            uri: audioUpload.url,
            title: title.trim(),
            artist: req.user.id,
            coverImage: coverImageUrl,
            album: albumId || null
        });

        // If an album ID is provided, append track to the album
        if (albumId) {
            await albumModel.findByIdAndUpdate(albumId, {
                $addToSet: { musics: music._id }
            });
        }

        const populated = await musicModel.findById(music._id).populate("artist", "username email role");

        return res.status(201).json({
            message: "Music uploaded successfully",
            music: normalizeTrack(populated)
        });
    } catch (err) {
        console.error("Create music error:", err);
        return res.status(500).json({ message: "Failed to upload music: " + err.message });
    }
}

// Create an Album (Artist only)
async function createAlbum(req, res) {
    try {
        const { title, description, musics = [] } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Album title is required" });
        }

        let coverImageUrl = "";
        if (req.file) {
            const coverUpload = await uploadFile(req.file.buffer, req.file.originalname, "covers");
            coverImageUrl = coverUpload.url;
        }

        let musicIds = [];
        if (typeof musics === "string") {
            try {
                musicIds = JSON.parse(musics);
            } catch (e) {
                musicIds = musics.split(",").map(id => id.trim()).filter(Boolean);
            }
        } else if (Array.isArray(musics)) {
            musicIds = musics;
        }

        const album = await albumModel.create({
            title: title.trim(),
            description: description || "",
            coverImage: coverImageUrl,
            artist: req.user.id,
            musics: musicIds
        });

        // Update tracks to reference this album
        if (musicIds.length > 0) {
            await musicModel.updateMany(
                { _id: { $in: musicIds } },
                { $set: { album: album._id } }
            );
        }

        const populatedAlbum = await albumModel.findById(album._id)
            .populate("artist", "username email")
            .populate("musics");

        return res.status(201).json({
            message: "Album created successfully",
            album: populatedAlbum
        });
    } catch (err) {
        console.error("Create album error:", err);
        return res.status(500).json({ message: "Failed to create album: " + err.message });
    }
}

// Get all songs (with search support)
async function getAllMusics(req, res) {
    try {
        const { search } = req.query;
        let query = {};

        if (search) {
            query.title = { $regex: search, $options: "i" };
        }

        const musics = await musicModel.find(query)
            .populate("artist", "username email")
            .populate("album", "title coverImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Musics fetched successfully",
            musics: musics.map(normalizeTrack)
        });
    } catch (err) {
        console.error("Get all musics error:", err);
        return res.status(500).json({ message: "Failed to fetch musics" });
    }
}

// Get songs uploaded by logged-in artist
async function getMyMusics(req, res) {
    try {
        const musics = await musicModel.find({ artist: req.user.id })
            .populate("album", "title coverImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Artist musics fetched successfully",
            musics: musics.map(normalizeTrack)
        });
    } catch (err) {
        console.error("Get my musics error:", err);
        return res.status(500).json({ message: "Failed to fetch artist musics" });
    }
}

// Delete a song (Artist only)
async function deleteMusic(req, res) {
    try {
        const { id } = req.params;
        const music = await musicModel.findOne({ _id: id, artist: req.user.id });

        if (!music) {
            return res.status(404).json({ message: "Song not found or unauthorized to delete" });
        }

        await musicModel.findByIdAndDelete(id);

        // Remove from album if linked
        if (music.album) {
            await albumModel.findByIdAndUpdate(music.album, {
                $pull: { musics: id }
            });
        }

        return res.status(200).json({ message: "Song deleted successfully" });
    } catch (err) {
        console.error("Delete music error:", err);
        return res.status(500).json({ message: "Failed to delete song" });
    }
}

// Get all albums
async function getAllAlbums(req, res) {
    try {
        const albums = await albumModel.find()
            .populate("artist", "username email")
            .populate("musics")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Albums fetched successfully",
            albums
        });
    } catch (err) {
        console.error("Get all albums error:", err);
        return res.status(500).json({ message: "Failed to fetch albums" });
    }
}

// Get single album by ID
async function getAlbumById(req, res) {
    try {
        const { albumId } = req.params;
        const album = await albumModel.findById(albumId)
            .populate("artist", "username email")
            .populate({
                path: "musics",
                populate: { path: "artist", select: "username email" }
            });

        if (!album) {
            return res.status(404).json({ message: "Album not found" });
        }

        return res.status(200).json({
            message: "Album fetched successfully",
            album
        });
    } catch (err) {
        console.error("Get album by id error:", err);
        return res.status(500).json({ message: "Failed to fetch album" });
    }
}

// Get albums created by the logged in artist
async function getMyAlbums(req, res) {
    try {
        const albums = await albumModel.find({ artist: req.user.id })
            .populate("musics")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Artist albums fetched successfully",
            albums
        });
    } catch (err) {
        console.error("Get my albums error:", err);
        return res.status(500).json({ message: "Failed to fetch artist albums" });
    }
}

module.exports = {
    createMusic,
    createAlbum,
    getAllMusics,
    getMyMusics,
    deleteMusic,
    getAllAlbums,
    getAlbumById,
    getMyAlbums
};