const express = require('express');
const musicController = require("../controllers/music.controller");
const { authArtist, authRequired } = require("../middlewares/auth.middleware");
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
});

const router = express.Router();

// Artist routes (upload songs, albums, view own uploads)
router.post(
    "/upload",
    authArtist,
    upload.fields([
        { name: "music", maxCount: 1 },
        { name: "coverImage", maxCount: 1 }
    ]),
    musicController.createMusic
);

router.post(
    "/album",
    authArtist,
    upload.single("coverImage"),
    musicController.createAlbum
);

router.get("/artist/mine", authArtist, musicController.getMyMusics);
router.get("/artist/albums", authArtist, musicController.getMyAlbums);
router.delete("/:id", authArtist, musicController.deleteMusic);

// Public / Listener routes (browse songs and albums)
router.get("/", musicController.getAllMusics);
router.get("/albums", musicController.getAllAlbums);
router.get("/albums/:albumId", musicController.getAlbumById);

module.exports = router;