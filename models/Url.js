const mongoose = require('mongoose');
const urlSchema = new mongoose.Schema({
    shortId: { type: String, required: true, unique: true },
    originalUrl: { type: String, required: true },
    password: { type: String }, // New: store the password, can be undefined
    visitHistory: [
        { timestamp: { type: Number } }
    ]
});
module.exports = mongoose.model('Url', urlSchema);
