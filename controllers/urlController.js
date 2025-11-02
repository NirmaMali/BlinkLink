const { nanoid } = require('nanoid');
const Url = require('../models/Url');

exports.generateShortUrl = async (req, res) => {
    const { url, customSlug, password } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }
    const shortId = customSlug && customSlug.length > 0 ? customSlug : nanoid(8);
    try {
        const exists = await Url.findOne({ shortId });
        if (exists) {
            return res.status(409).json({ error: 'Custom code already taken. Choose another.' });
        }
        const newUrl = await Url.create({
            shortId,
            originalUrl: url,
            password: password || null,
            visitHistory: [],
        });
        return res.json({ id: shortId });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

exports.redirectToOriginalUrl = async (req, res) => {
    const { shortId } = req.params;
    const { password } = req.query;

    try {
        const entry = await Url.findOne({ shortId });
        if (!entry) {
            return res.status(404).json({ error: 'Short URL not found' });
        }

        // If password is set, require it
        if (entry.password) {
            if (!password || password !== entry.password) {
                // Simple HTML prompt for password (can be more advanced in real deployments)
                return res.status(401).send(`
                    <html>
                        <body style="font-family:Arial;padding:2em;">
                            <h2>Password required for this link</h2>
                            <form method="GET">
                                <input type="password" name="password" placeholder="Enter password" style="padding:0.7em;border-radius:6px;border:1px solid #999;">
                                <button type="submit" style="background:#2563eb;color:#fff;padding:0.7em 1.4em;border:none;border-radius:8px;margin-left:0.7em;">Unlock</button>
                            </form>
                            ${password ? '<div style="color:#e11d48;margin-top:1em;font-size:1.06em;">Incorrect password.</div>' : ''}
                        </body>
                    </html>
                `);
            }
        }

        // Log visit
        await Url.updateOne(
            { shortId },
            { $push: { visitHistory: { timestamp: Date.now() } } }
        );

        return res.redirect(entry.originalUrl);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};


exports.getAnalytics = async (req, res) => {
    const { shortId } = req.params;
    try {
        const url = await Url.findOne({ shortId });
        if (!url) {
            return res.status(404).json({ error: 'Short URL not found' });
        }
        return res.json({
            totalClicks: url.visitHistory.length,
            visitHistory: url.visitHistory,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
