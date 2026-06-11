const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bodyparser = require('body-parser');
const cors = require('cors');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

dotenv.config();

const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET || 'change-me-in-production';
const secretKeyHex =
    process.env.ENCRYPTION_KEY ||
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = ['https://lockcraft.onrender.com', 'http://localhost:5173'];
const algorithm = 'aes-256-cbc';
const secretKey = Buffer.from(secretKeyHex, 'hex');

if (secretKey.length !== 32) {
    throw new Error('ENCRYPTION_KEY must be a 64-character hex string.');
}

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
}));



app.set('trust proxy', true);
app.options('*', cors());
app.use(bodyparser.json());

mongoose.connect(mongoUri)
    .then(() => console.log('MongoDB connected'))
    .catch((err) => console.log('MongoDB connection error ', err));

mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to mongoDB');
});

mongoose.connection.on('error', (err) => {
    console.log('Mongoose connection error', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected from mongoDB');
});



function encryptText(text = '') {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
    let encrypted = cipher.update(String(text), 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
}

function decryptText(text = '') {
    if (!text) {
        return '';
    }

    const [ivText, encryptedText] = text.split(':');
    const decipher = crypto.createDecipheriv(
        algorithm,
        secretKey,
        Buffer.from(ivText, 'hex')
    );
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
}

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
    const [salt, hash] = storedHash.split(':');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    const originalHash = Buffer.from(hash, 'hex');

    if (derivedKey.length !== originalHash.length) {
        return false;
    }

    return crypto.timingSafeEqual(derivedKey, originalHash);
}

function createToken(user) {
    return jwt.sign(
        {
            sub: user._id.toString(),
            email: user.email,
            name: user.name,
        },
        jwtSecret,
        { expiresIn: '7d' }
    );
}

function sanitizeUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
    };
}

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.slice(7);

    try {
        const payload = jwt.verify(token, jwtSecret);
        req.user = payload;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true },
    },
    { timestamps: true }
);

const PasswordSchema = new mongoose.Schema({
    site: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    additionalFields: [{
        type: { type: String, default: '' },
        value: { type: String, default: '' },
        isSensitive: { type: Boolean, default: false }
    }],
    userId: { type: String, required: true }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Password = mongoose.models.Password || mongoose.model('Password', PasswordSchema);

app.get('/health', (_req, res) => {
    res.json({ ok: true });
});

app.post('/auth/register', async (req, res) => {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({ message: 'An account with this email already exists' });
        }

        const user = await User.create({
            name,
            email,
            passwordHash: hashPassword(password),
        });

        const token = createToken(user);
        return res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (error) {
        console.log('Registration error', error);
        return res.status(500).json({ message: 'Unable to create account' });
    }
});

app.post('/auth/login', async (req, res) => {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const user = await User.findOne({ email });

        if (!user || !verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = createToken(user);
        return res.json({ token, user: sanitizeUser(user) });
    } catch (error) {
        console.log('Login error', error);
        return res.status(500).json({ message: 'Unable to sign in' });
    }
});

app.get('/auth/me', requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.user.sub);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.json({ user: sanitizeUser(user) });
    } catch (error) {
        console.log('Current user error', error);
        return res.status(500).json({ message: 'Unable to fetch user' });
    }
});

app.get('/', requireAuth, async (req, res) => {
    try {
        const passwords = await Password.find({ userId: req.user.sub }).sort({ createdAt: -1 });

        if (!passwords.length) {
            return res.status(404).json({ message: 'No passwords found' });
        }

        const decryptedPasswords = passwords.map((record) => ({
            ...record.toObject(),
            site: decryptText(record.site),
            username: decryptText(record.username),
            password: decryptText(record.password),
            additionalFields: (record.additionalFields || []).map((field) => ({
                type: decryptText(field.type),
                value: decryptText(field.value),
                isSensitive: field.isSensitive,
            })),
        }));

        return res.json(decryptedPasswords);
    } catch (error) {
        console.log('Error fetching passwords', error);
        return res.status(500).json({ message: 'Error fetching passwords' });
    }
});

app.post('/', requireAuth, async (req, res) => {
    const { site, username, password, additionalFields = [] } = req.body;

    if (!site || !username || !password) {
        return res.status(400).json({ message: 'Site, username, and password are required' });
    }

    try {
        const processedAdditionalFields = additionalFields.map((field) => ({
            type: encryptText(field.type || ''),
            value: encryptText(field.value || ''),
            isSensitive: Boolean(field.isSensitive),
        }));

        const newPassword = await Password.create({
            site: encryptText(site),
            username: encryptText(username),
            password: encryptText(password),
            additionalFields: processedAdditionalFields,
            userId: req.user.sub,
        });

        return res.status(201).json({
            ...newPassword.toObject(),
            site,
            username,
            password,
            additionalFields,
        });
    } catch (error) {
        console.log('Error saving passwords', error);
        return res.status(500).json({ message: 'Error saving passwords' });
    }
});

app.put('/', requireAuth, async (req, res) => {
    const { _id, site, username, password, additionalFields = [] } = req.body;

    if (!_id || !site || !username || !password) {
        return res.status(400).json({ message: 'Password id, site, username, and password are required' });
    }

    try {
        const processedAdditionalFields = additionalFields.map((field) => ({
            type: encryptText(field.type || ''),
            value: encryptText(field.value || ''),
            isSensitive: Boolean(field.isSensitive),
        }));

        const updatedPassword = await Password.findOneAndUpdate(
            { _id, userId: req.user.sub },
            {
                site: encryptText(site),
                username: encryptText(username),
                password: encryptText(password),
                additionalFields: processedAdditionalFields,
            },
            { new: true }
        );

        if (!updatedPassword) {
            return res.status(404).json({ message: 'Password not found' });
        }

        return res.json({
            ...updatedPassword.toObject(),
            site,
            username,
            password,
            additionalFields,
        });
    } catch (error) {
        console.log('Error updating password', error);
        return res.status(500).json({ message: 'Error updating password' });
    }
});

app.delete('/', requireAuth, async (req, res) => {
    const { _id } = req.body;

    if (!_id) {
        return res.status(400).json({ message: 'Password id is required' });
    }

    try {
        const deletedPassword = await Password.findOneAndDelete({ _id, userId: req.user.sub });

        if (!deletedPassword) {
            return res.status(404).json({ message: 'Password not found' });
        }

        return res.json({ message: 'Password deleted successfully' });
    } catch (error) {
        console.log('Error deleting password', error);
        return res.status(500).json({ message: 'Error deleting password' });
    }
});

app.listen(port, () => {
    console.log(`Server running on ${port}`);
});
