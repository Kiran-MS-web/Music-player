require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const userModel = require('../models/user.model');
const musicModel = require('../models/music.model');
const albumModel = require('../models/album.model');
const { uploadFile } = require('../services/storage.service');

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');

        // Check if songs already exist
        const count = await musicModel.countDocuments();
        if (count > 0) {
            console.log(`Database already has ${count} tracks. Seeding skipped.`);
            process.exit(0);
        }

        console.log('Seeding initial demo artists and music catalog...');

        // 1. Create Demo Artists and User
        const hashedPassword = await bcrypt.hash('password123', 10);
        
        let artist1 = await userModel.findOne({ username: 'alan_walker' });
        if (!artist1) {
            artist1 = await userModel.create({
                username: 'alan_walker',
                email: 'alan@melodia.io',
                password: hashedPassword,
                role: 'artist'
            });
        }

        let artist2 = await userModel.findOne({ username: 'sia_music' });
        if (!artist2) {
            artist2 = await userModel.create({
                username: 'sia_music',
                email: 'sia@melodia.io',
                password: hashedPassword,
                role: 'artist'
            });
        }

        let demoUser = await userModel.findOne({ username: 'listener_demo' });
        if (!demoUser) {
            demoUser = await userModel.create({
                username: 'listener_demo',
                email: 'demo@melodia.io',
                password: hashedPassword,
                role: 'user'
            });
        }

        // 2. Scan and upload songs from sample-data/songs/
        const potentialDirs = [
            path.join(__dirname, '../../../sample-data/songs'),
            path.join(__dirname, '../../sample-data/songs'),
            path.join(__dirname, '../../../songs'),
            path.join(__dirname, '../../songs')
        ];

        let songsDir = potentialDirs.find(d => fs.existsSync(d)) || potentialDirs[0];
        const songRecords = [];

        if (fs.existsSync(songsDir)) {
            const folders = fs.readdirSync(songsDir);
            for (const folder of folders) {
                const folderPath = path.join(songsDir, folder);
                if (fs.statSync(folderPath).isDirectory()) {
                    const files = fs.readdirSync(folderPath);
                    for (const file of files) {
                        if (file.endsWith('.mp3')) {
                            const filePath = path.join(folderPath, file);
                            const buffer = fs.readFileSync(filePath);
                            const upload = await uploadFile(buffer, file, 'music');

                            let cleanTitle = file.replace('.mp3', '')
                                .replace('_Offblogmedia.com', '')
                                .replace(/_/g, ' ');

                            const isFolderTwo = folder === 'two';
                            const assignedArtist = isFolderTwo ? artist2 : artist1;

                            const song = await musicModel.create({
                                title: cleanTitle,
                                uri: upload.url,
                                artist: assignedArtist._id,
                                coverImage: '/image/playlist1.jpeg'
                            });
                            songRecords.push(song);
                            console.log(`Seeded track: ${cleanTitle}`);
                        }
                    }
                }
            }
        }

        // 3. Create Sample Albums
        if (songRecords.length >= 2) {
            const album1Tracks = songRecords.slice(0, 2).map(s => s._id);
            const album1 = await albumModel.create({
                title: 'Daily Mix 1',
                description: 'Featuring acoustic melodies and top global hits.',
                coverImage: '/image/playlist1.jpeg',
                artist: artist1._id,
                musics: album1Tracks
            });
            await musicModel.updateMany({ _id: { $in: album1Tracks } }, { $set: { album: album1._id } });
            console.log('Seeded Album: Daily Mix 1');
        }

        if (songRecords.length >= 4) {
            const album2Tracks = songRecords.slice(2).map(s => s._id);
            const album2 = await albumModel.create({
                title: 'Daily Mix 2',
                description: 'High energy pop, electronic beats, and dance hits.',
                coverImage: '/image/playlist1.jpeg',
                artist: artist2._id,
                musics: album2Tracks
            });
            await musicModel.updateMany({ _id: { $in: album2Tracks } }, { $set: { album: album2._id } });
            console.log('Seeded Album: Daily Mix 2');
        }

        console.log('Seeding finished successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
}

seedData();
